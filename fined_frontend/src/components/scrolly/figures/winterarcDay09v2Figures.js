// WinterArc Day 9 v2 "Risk and Return" (rebuilt 2026-12-08 after the owner
// found the dot cloud confusing): one character (Arjun), three figures.
// Every return and company here is made up and says so. Checked by script
// (winterarcDays815.test.js): the replay's shares fund ₹10,000 → ₹21,104 with
// 3 loss years, FD ₹18,771; year 5 then 6 = +9.2% over two years; the fee jar
// in a year like year 5 = ₹31,200; the four baskets on ₹60,000 = ₹24,000 /
// ₹46,600 / ₹60,780 / ₹69,720.
import { WA9_CH3_BASKETS } from "./winterarcDay09Figures";

// Chapter 1 · "What 40% leaves out" (Replay.jsx)
export const WA9V2_CH1_REPLAY = {
  start: 10000,
  fdRate: 6.5,
  // the shares fund's ten made-up years; year 6 is the reel's +40%
  shares: [12, 18, -9, 15, -22, 40, 8, -6, 24, 11],
  reelYear: 6,
  feeJar: 40000,
  longJar: 60000,
  msPerYear: 650,
  notes: [
    "Arjun's ₹1,00,000, split by when he needs it.",
    "₹10,000 in each, the same 10 years. Press play.",
    "The year the reel showed you, and the year before it.",
    "Tap a year. What if the fee had been due at the end of it?",
  ],
  texts: {
    reel_tag: "Reel",
    reel: "This fund made 40% last year",
    reel_sub: "Don't miss the next one!",
    fee_jar: "Sister's fee",
    fee_when: "Due in 1 year",
    long_jar: "Long-term",
    long_when: "Not needed for 10 years",
    play: "Replay the 10 years",
    replay: "Replay again",
    guess_first: "Make your guess on the card first.",
    fd: "FD at 6.5%",
    sharesLabel: "Shares fund",
    loss_count: "{n} of 10 years lost money.",
    pair: "Years 5 and 6 together: {r}",
    pair_note: "The 40% mostly won back the year before.",
    pick: "Tap any year above.",
    fee_out: "Year {y}: the ₹40,000 fee jar in shares ends at {v}. In the FD: {fd}.",
    short: "{s} short of the fee.",
    ok: "Enough for the fee.",
    foot: "Made-up returns to show a pattern. Real markets can do better or worse.",
  },
};

// Chapter 2 · "Six ways money goes wrong" (RiskScenes.jsx)
export const WA9V2_CH2_SCENES = {
  cards: [
    { id: "market", scene: "fall", line: "The whole market fell 20% in a month, and Mum's fund fell with it.", risk: "Market risk", shield: "Time: money you won't need for years can wait for a recovery.", time: true },
    { id: "inflation", scene: "thali", line: "Mum's FD paid 6% a year while prices rose 7%.", risk: "Inflation risk", shield: "Something that can grow faster than prices.", time: false },
    { id: "credit", scene: "chat", line: "A company that borrowed Mum's money stopped paying it back.", risk: "Credit risk", shield: "Check who you're lending to, and spread it out.", time: false },
    { id: "liquidity", scene: "house", line: "Mum needed cash in a week. Her flat took 5 months to sell.", risk: "Liquidity risk", shield: "An emergency fund you can reach today (Day 6).", time: false },
    { id: "concentration", scene: "eggs", line: "Mum once put everything into one company. It collapsed.", risk: "Concentration risk", shield: "Spread across many companies and industries.", time: false },
    { id: "rate", scene: "seesaw", line: "Interest rates went up, and the price of Mum's old bond fell.", risk: "Interest-rate risk", shield: "Match the bond's length to when you need the money (Day 13).", time: false },
  ],
  answerLevel: 5,
  notes: [
    "Six things that went wrong with Mum's money. Tap each card to name the risk.",
    "Each risk has its own shield. Time only fixes one of them.",
    "Where would a fund holding mostly company shares sit?",
  ],
  texts: {
    opened: "{n} of 6 named",
    all: "All six named. Scroll on.",
    tap: "Tap to name it",
    time_yes: "Time helps",
    time_no: "Time doesn't help",
    dial_pick: "Tap a level for a fund that holds mostly company shares.",
    dial_after: "You picked {pick}. Most share-based funds sit at High or Very High.",
    dial_foot: "The riskometer tells you how risky the fund's holdings are, not whether it suits you.",
  },
};

// Chapter 3 · "The reel's tip, or a basket?" (Newsroom.jsx): the same made-up
// companies and year as Day 9 v1, with a look for each card.
const LOOK = {
  chai: { icon: "☕", tint: "#f08c00" },
  volt: { icon: "🛵", tint: "#1c7ed6" },
  spark: { icon: "🔋", tint: "#1c7ed6" },
  shuttle: { icon: "🚲", tint: "#1c7ed6" },
  pixel: { icon: "💳", tint: "#7048e8" },
  green: { icon: "🛒", tint: "#2f9e44" },
  byte: { icon: "📚", tint: "#e64980" },
  sun: { icon: "☀️", tint: "#fab005" },
  kisan: { icon: "🌾", tint: "#5c940d" },
  steel: { icon: "🏗️", tint: "#495057" },
};

export const WA9V2_CH3_NEWS = {
  amount: 60000,
  companies: WA9_CH3_BASKETS.companies.map((k) => ({ ...k, ...LOOK[k.id] })),
  presets: [
    { id: "reel", label: "The reel's tip", ids: ["byte"] },
    { id: "ev", label: "Arjun's EV idea", ids: ["volt", "spark", "shuttle"] },
    { id: "five", label: "One from five industries", ids: ["chai", "volt", "pixel", "sun", "kisan"] },
    { id: "all", label: "All ten", ids: ["chai", "volt", "spark", "shuttle", "pixel", "green", "byte", "sun", "kisan", "steel"] },
  ],
  news: [
    { text: "Byte Tutor in accounting scandal", ids: ["byte"], tone: "bad" },
    { text: "EV subsidy cut hits scooter makers", ids: ["volt", "spark", "shuttle"], tone: "bad" },
    { text: "Solar demand surges", ids: ["sun"], tone: "good" },
    { text: "Everyone else: an ordinary year", ids: ["chai", "pixel", "green", "kisan", "steel"], tone: "calm" },
  ],
  msPerHeadline: 1100,
  swap: ["volt", "pixel", "kisan"],
  evIds: ["volt", "spark", "shuttle"],
  notes: [
    "Ten made-up companies. Pick any, or a preset. Arjun's ₹60,000 splits equally.",
    "One made-up year. Run it and watch the news land.",
    "The same year, four baskets, ₹60,000 each.",
    "Three companies, one cause.",
  ],
  texts: {
    count: "{n} companies · {m} industries",
    empty: "Pick at least one company.",
    run: "Run the year",
    rerun: "Run it again",
    pick_first: "Pick a basket in the step before first.",
    result: "Arjun's ₹60,000 is now {v} ({r}).",
    yours: "yours",
    swap_btn: "Swap two EV makers for other industries",
    back_btn: "Back to three EV makers",
    one_cause: "One cause: EV subsidy cut",
    three_causes: "Three different businesses",
    swapped: "Three EV makers: {ev}. Volt, Pixel Pay and Kisan Seeds: {mix}. Spreading works across things that don't fall for the same reason.",
    foot: "Fictional companies and one made-up year.",
  },
};
