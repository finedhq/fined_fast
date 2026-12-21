// WinterArc Day 21 v2 "Investment Scams and Investor Protection" (built
// 2026-12-10). The mentor, messages, apps and IDs are made up (*). Real
// (checked 10 Dec 2026): SEBI's validated "@valid" UPI handles (format
// name.category@valid<bank>, e.g. .brk for brokers, .mf for mutual funds) and
// the SEBI Check tool, live since 1 Oct 2025; 1930 and cybercrime.gov.in, the
// national cyber-fraud helpline and portal (I4C, Ministry of Home Affairs).
// Checked by script (winterarcDays1630.test.js): 4% a month ≈ 60% a year.

// Chapter 1 · "How a Ponzi runs" (PonziTank.jsx)
export const WA21V2_CH1_PONZI = {
  monthly: 4,
  members: [10, 14, 20, 28, 40, 56],
  notes: ["The mentor's money tank*.", "Members needed each month to keep paying*.", "New members slow down*."],
  texts: {
    guess_first: "Guess in the story first, then label the pipes.",
    newmoney: "New members' money",
    payouts: "\"Returns\" to earlier members",
    revealed: "The \"returns\" are just new members' money, passed along.",
    play: "Play six months",
    again: "Play again",
    played: "From 10 members to 56 in six months, and it still needs more every month.",
    slow: "Slow the new members",
    undo: "Back to six months",
    slowed: "New money slows, payouts don't. The tank runs dry and the last 16 to join lose the most.",
    members: "members",
  },
};

// Chapter 2 · "Spot the flags" (ScamInbox.jsx)
export const WA21V2_CH2_INBOX = {
  messages: [
    { id: "m1", from: "Profit Mentor*", text: "Guaranteed 4% every month. Only 3 seats left!", scam: true, tell: "guarantee" },
    { id: "m2", from: "Video ad", text: "A famous CEO says: \"This app doubled my money.\"", scam: true, tell: "famous" },
    { id: "m3", from: "Tips group*", text: "Buy XYZ* before 3 pm, it'll jump 50%!", scam: true, tell: "hurry" },
    { id: "m4", from: "Profit Mentor*", text: "Pay ₹5,000 joining fee to profitmentor@okbank*", scam: true, tell: "person" },
    { id: "m5", from: "Arjun's fund house", text: "Your SIP of ₹2,000 has been processed.", scam: false, tell: "ok" },
    { id: "m6", from: "Arjun's broker", text: "Contract note for today's trade is attached.", scam: false, tell: "ok" },
  ],
  tells: [
    { id: "guarantee", label: "Guaranteed high returns" },
    { id: "hurry", label: "A hurry" },
    { id: "famous", label: "Borrowed trust" },
    { id: "person", label: "Pay a person, not a firm" },
  ],
  why: {
    guarantee: "A guarantee of high returns. Nothing that earns a lot is guaranteed.",
    famous: "Borrowed trust: famous faces can be deepfaked.",
    hurry: "A hurry, and a promised jump. Real advice doesn't come with a stopwatch.",
    person: "Money to a personal UPI ID, not a registered firm.",
    ok: "Routine: from a firm he already uses, asking for nothing.",
  },
  screenshot: [48250, 1.2e5, 3.6e5, 9.9e5],
  notes: ["Arjun's inbox*. Tap a message, then stamp it.", "The four tells.", "The mentor's \"proof\"*."],
  texts: {
    pick: "Tap a message, then stamp it.",
    red: "Red flag",
    ok: "Looks OK",
    right: "Right.",
    wrong: "Look again.",
    guess_first: "Guess in the story first, then light the tells.",
    tells_out: "The guarantee is the surest tell on its own. The others make a scam more convincing.",
    edit: "Edit",
    edited: "Edited in two seconds with a free app. Screenshots prove nothing.",
    shot: "Today's profit",
  },
};

// Chapter 3 · "Check before you pay" (VerifyDesk.jsx)
export const WA21V2_CH3_VERIFY = {
  gates: [
    { id: "sebi", label: "Registered?", how: "On SEBI's register (or SEBI Check)" },
    { id: "upi", label: "@valid ID?", how: "Pays to a validated UPI ID like name.brk@valid<bank>" },
    { id: "app", label: "Official app?", how: "App or site linked from the firm's own website" },
  ],
  runners: {
    mentor: { name: "The mentor*", passes: 0, upi: "profitmentor@okbank*" },
    broker: { name: "Arjun's broker*", passes: 3, upi: "abcbroker.brk@validbank*" },
  },
  routes: [
    { id: "1930", label: "Call 1930", when: "Money just left your account to a scammer. Call at once so banks can try to freeze it." },
    { id: "portal", label: "cybercrime.gov.in", when: "Report online with screenshots, UPI IDs and dates. Also use it after calling 1930." },
  ],
  notes: ["Three gates before paying*.", "A registered broker's payment ID*.", "If money has already gone."],
  texts: {
    run_mentor: "Run the mentor",
    run_broker: "Run the broker",
    stopped: "Stopped at gate 1: not on SEBI's register. Arjun pays nothing.",
    passed: "All three gates pass. That's who Arjun can pay.",
    route: "Tap a route.",
  },
};
