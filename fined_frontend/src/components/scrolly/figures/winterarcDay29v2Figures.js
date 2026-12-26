// WinterArc Day 29 v2 "Your First Money Plan" (built 2026-12-25). Arjun's
// numbers carry on from Day 27 (₹38,100 in hand: ₹22,000 bills, ₹5,000 SIP,
// ₹3,000 emergency jar, ₹8,100 fun) and Day 26 (₹15,000 already saved).
// Every amount and sample mix is made up (*). The builder keeps everything in
// the reader's browser. Checked in winterarcDays1630.test.js.

// Chapter 1 · "Arjun's page" (PlanPage.jsx)
export const WA29V2_CH1_PAGE = {
  lines: [
    { id: "in", icon: "money", label: "Money in", value: "₹38,100 a month" },
    { id: "bills", icon: "house", label: "Rent and bills", value: "₹22,000" },
    { id: "sip", icon: "plant", label: "SIP, for 10+ years away", value: "₹5,000" },
    { id: "jar", icon: "umbrella", label: "Emergency jar", value: "₹3,000" },
    { id: "fun", icon: "confetti", label: "Fun", value: "₹8,100" },
  ],
  bills: 22000,
  have: 15000,
  fun: 8100,
  adds: [3000, 4500, 6000],
  notes: ["Arjun's plan*, line by line.", "His plan*, all five lines.", "The jar's target: 3 months of bills*."],
  texts: {
    add: "Write the next line",
    writing: "Tap to write each line. They should add up to ₹38,100.",
    adds_up: "₹22,000 + ₹5,000 + ₹3,000 + ₹8,100 = ₹38,100. Every rupee has a job.",
    guess_first: "Guess in the story first.",
    found: "The SIP says what it's for. The jar only says how much goes in, so Arjun can't tell when it's full.",
    months: "₹66,000 target − ₹15,000 saved = ₹51,000 to go. At {a} a month: {m} months. Fun gets {f}.",
  },
};

// Chapter 2 · "Three starting points" (ThreePaths.jsx)
export const WA29V2_CH2_PATHS = {
  paths: [
    { id: "pocket", label: "Pocket money", icon: "backpack", income: 3000, first: "Write down every rupee you spend for a month. Then move ₹600 to a separate account." },
    { id: "intern", label: "Internship", icon: "laptop", income: 15000, first: "Move ₹3,000 the day the stipend lands. Fill the emergency jar before anything else." },
    { id: "salary", label: "First salary", icon: "briefcase", income: 45000, first: "Read the payslip first (Day 27). Then set the ₹9,000 to move by itself on salary day." },
  ],
  notes: ["Pick a starting point*. Same 50/30/20 split.", "Three jars*, each holding 3 months of needs.", "The first step from each starting point."],
  texts: {
    split: "{n} for needs, {w} for wants, {s} saved.",
    guess_first: "Guess in the story first.",
    ready: "Press play and watch the three jars.",
    race: "All three fill in the 8th month. The amounts differ, but the share is the same.",
  },
  race: "Run the months",
  again: "Run it again",
};

// Chapter 3 · "Build your plan" (PlanBuilder.jsx)
export const WA29V2_CH3_BUILDER = {
  pathsChapter: "wa-d29-ch2-paths",
  incomes: [2000, 3000, 5000, 8000, 10000, 15000, 20000, 25000, 30000, 38000, 45000, 60000, 80000, 100000],
  startIncome: 15000,
  shares: [10, 20, 30],
  goals: [
    { id: "trip", label: "A trip", icon: "plane", cost: 12000 },
    { id: "course", label: "A course", icon: "book", cost: 20000 },
    { id: "laptop", label: "A laptop", icon: "laptop", cost: 40000 },
  ],
  dates: [6, 12, 24],
  comfort: [
    { id: "sell", label: "I'd sell", equity: 50 },
    { id: "hold", label: "I'd hold on", equity: 70 },
    { id: "shrug", label: "I'd be fine", equity: 80 },
  ],
  notes: ["Your money in, and what you save.", "One goal with a date.", "Your plan on one page."],
  foot: "Only you can see this. It stays in this browser tab and isn't marked.",
  texts: {
    split: "{s} saved a month. {n} for needs and {w} for wants.",
    fits: "{g} a month for the goal, {l} left for your emergency jar.",
    exact: "{g} a month for the goal, and nothing left for the emergency jar. Try a later date.",
    short: "This needs {g} a month, {x} more than you save. Try a later date or a smaller goal.",
    done: "Your plan is ready. Change anything and the card changes with it.",
    saved: "Your plan is saved as a picture. If it didn't download, press and hold it.",
  },
};
