// WinterArc Day 20 v2 "Behavioural Finance" (built 2026-12-10). Kulhad*,
// Rocket Noodles* and every price are made up and marked *. Real: SEBI's
// study "Trading Behaviour of Individual Traders in the Equity Derivatives
// Segment", released 20 Aug 2026: 87.7% of individual traders had net losses
// in FY26 (shown as 88 of 100 dots). Loss aversion "about twice as strong"
// is the common finding of choice studies (Kahneman & Tversky and later
// work), stated as "studies suggest". Checked by script
// (winterarcDays1630.test.js): 100 shares at ₹60 = ₹6,000; at ₹45 = ₹4,500
// (−₹1,500, −25%); held to ₹58 = ₹5,800.

// Chapter 1 · "Panic" (GroupChat.jsx)
export const WA20V2_CH1_CHAT = {
  shares: 100,
  bought: 60,
  low: 45,
  month: [45, 47, 52, 50, 55, 58],
  messages: [
    { who: "A friend", text: "KULHAD IS FINISHED" },
    { who: "Someone's cousin", text: "my uncle says they owe crores, sell now" },
    { who: "A friend", text: "−25% already, it'll go to zero" },
    { who: "Forwarded", text: "BREAKING: Kulhad shops shutting" },
  ],
  replies: { sell: "Selling everything now.", check: "Wait. Checking if this is even true.", more: "Buying more while it's cheap." },
  notes: ["Arjun's 100 Kulhad shares*, bought at ₹60.", "The month after the rumour*.", "The scale in your head."],
  texts: {
    guess_first: "Guess in the story first. Arjun's reply appears below the chat.",
    ff: "Fast-forward a month",
    again: "Play it again",
    sold: "Sold at ₹45",
    held: "Held",
    ff_out: "Selling at ₹45 locked in −₹1,500. Holding, he's at ₹5,800, down ₹200. This time the rumour was false.",
    lose: "Lose ₹1,000",
    win: "Win ₹1,000",
    reset: "Clear the scale",
    scale_out: "Same ₹1,000 each side, but the loss weighs about twice as much.",
    scale_pick: "Tap Lose and Win to load the scale.",
  },
};

// Chapter 2 · "FOMO and the herd" (HerdRun.jsx)
export const WA20V2_CH2_HERD = {
  rise: [100, 110, 124, 140, 158, 180],
  fall: [180, 150, 120, 95, 80, 70],
  crowd: 30,
  sebi: { lost: 88, of: 100, exact: 87.7, year: "FY26", released: "20 Aug 2026" },
  notes: ["Rocket Noodles*, one hot week.", "The month after*.", "SEBI's FY26 study: individual traders in equity F&O."],
  texts: {
    join: "Join the crowd",
    stay: "Stay out",
    joined: "Arjun jumps in near ₹180.",
    stayed: "Arjun stays out and watches.",
    pick: "Join or stay out? No marks either way.",
    play: "Play the month",
    again: "Play it again",
    played_join: "Early buyers sold to later ones. Arjun, last in at ₹180, is down to ₹70.",
    played_stay: "Early buyers sold to later ones. The last ones in, near ₹180, are down to ₹70.",
    guess_first: "Guess in the story first, then colour the dots.",
    dots: "87.7% had net losses: about 88 of every 100.",
    source: "Source: SEBI study, released 20 Aug 2026.",
  },
};

// Chapter 3 · "Your own brain" (BiasDeck.jsx)
export const WA20V2_CH3_BIAS = {
  biases: [
    { id: "anchor", name: "Anchoring", line: "Stuck on the price you paid: \"I won't sell below ₹60.\"" },
    { id: "confirm", name: "Confirmation", line: "Reading only what agrees with you." },
    { id: "recent", name: "Recency", line: "\"It rose for 3 months, so it'll keep rising.\"" },
    { id: "over", name: "Overconfidence", line: "\"Two lucky picks. I'm a natural.\"" },
  ],
  rules: [
    { id: "wait", label: "Wait 24 hours before selling in a fall" },
    { id: "check", label: "Check news from two trusted sources" },
    { id: "need", label: "Never invest money I need within 3 years" },
    { id: "chat", label: "Don't buy just because a chat is excited" },
    { id: "yearly", label: "Review my mix once a year, not daily" },
    { id: "borrow", label: "Never borrow to invest" },
  ],
  pickMax: 3,
  events: [
    { id: "fall", label: "Kulhad −25% on a rumour", covers: ["wait", "check", "need", "yearly"] },
    { id: "frenzy", label: "Rocket Noodles +80% this week", covers: ["chat", "yearly"] },
    { id: "tip", label: "\"Can't lose! Borrow and buy\"", covers: ["check", "chat", "borrow"] },
  ],
  notes: ["Four shortcuts your brain takes. Flip each card.", "Pick three rules for your card*.", "Throw bad days at your rules."],
  texts: {
    flip: "Tap a card to flip it.",
    all: "Everyone has these. Rules help because they're decided before the moment.",
    pick: "Pick {left} more.",
    done: "Your card is ready. Next: test it.",
    card: "My money rules",
    next: "Next event",
    none: "None of your rules covers this one. Try swapping one in the step above.",
    some: "{n} of your rules would help here.",
    empty: "Pick your three rules in the step above first.",
  },
};
