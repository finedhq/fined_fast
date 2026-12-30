// WinterArc settings shown on the landing page. Values marked PLACEHOLDER are
// still being decided; change them here and the page follows. Set a section's
// flag to false to hide it (e.g. if the 27 Nov legal check removes a feature).

export const WINTERARC = {
  name: "WinterArc",
  tagline: "30 Days of Money",
  // Day 1 starts at midnight IST on this date (used for the countdown)
  startsAt: "2026-12-01T00:00:00+05:30",
  startDate: "1 Dec",
  endDate: "30 Dec",
  totalDays: 30,
  minAge: 18,

  // PLACEHOLDER values (still being simulated)
  pointsPerQuestion: 10,
  questionsPerDay: 3,
  finalePoints: 150,
  streakBonuses: [
    { days: 7, points: 10 },
    { days: 14, points: 20 },
    { days: 21, points: 30 },
    { days: 30, points: 40 },
  ],
  startingResets: 2,
  // Rules page values (TENTATIVE, from the brief)
  // Points for a right answer on try 1, 2 and 3. Matches TRY_POINTS in
  // winterarc_rules.py; change both together.
  tryPoints: [10, 5, 2],
  // A day's own window: answers inside it count on that day's board (the
  // daily prize). Every opened day pays full points until the end of endDate
  // (owner 2026-12-07, fair to late joiners). Matches winterarc_rules.py.
  lateFullHours: 36,
  streakGrace: "12:00 noon IST the next day",
  resetsExpire: "the end of 30 Dec",
  winnerResponseHours: 48,
  finalRulesDate: "27 Nov 2026",
  residency: "India",
  referralPoints: 10,
  // Referral contests (DECIDED: Nov one 2026-11-11, Dec one 2026-11-15). Each
  // counts friends brought in during its own window; the top referrer wins.
  // Nov one extended from 30 Nov to 12 Dec on 2026-11-29, then to 12 Dec on 2026-12-09 (overlaps Dec 1-12).
  referralContests: [
    { key: "nov", name: "Pre-launch referral contest", prize: "₹500", closes: "12 Dec 2026, 11:59 pm IST", endsAt: "2026-12-12T23:59:59+05:30", friendDays: "any one day by 12 Dec", results: "13 Dec 2026", extended: "Extended to 12 Dec" },
    // The December contest ("dec") was scrapped on 15 Dec 2026 for Phase 2 (owner)
  ],
  referralContestPrize: "₹500",
  // The referral prize's name, and the fewest friends needed to win it
  referralAwardName: "Avalanche Award",
  referralAwardMin: 3,
  // 60% of the 30 days (owner, 16 Dec 2026; was 21). The FinCoins Store's
  // certificate uses the same number (backend CERT_MIN_DAYS)
  certificateMinDays: 18,
  // No payment gateway (owner, 30 Dec 2026): people ask in the FinCoins Store,
  // the team sends a UPI QR and an admin marks it paid. The backend's PRICE in
  // routes/winterarc_certificate_requests.py must match.
  certificatePrice: "₹199",
  // E-Cell RBU (ECP), FCC VJTI and FinEd community members (owner, 30 Dec 2026; backend PARTNER_PRICE)
  certificatePartnerPrice: "₹99",

  // Prize pool and its split (DECIDED 2026-11-15). The parts add up to the pool.
  // ₹25,000 + Imagicaa's ₹30,000 of passes (2026-12-05)
  prizePool: "₹55,000",
  prizeNote: "Final top 3, a winner every day, and two referral contests.",
  finalPrizes: [
    { place: "1st", amount: "₹3,000" },
    { place: "2nd", amount: "₹2,000" },
    { place: "3rd", amount: "₹1,000" },
  ],
  dailyPrizeTotal: "₹3,000",
  dailyPrizeEach: "₹100", // shown on the rules page only; the landing says "a winner every day"
  // The daily winner card (winnerCard.js; owner's design 2026-12-03): what
  // each day's top scorer wins, as printed on the card
  dailyWinner: {
    cash: "₹100",
    cashLabel: "in cash",
    cashNote: "Straight to the winner",
    voucher: "₹250",
    voucherLabel: "Aguafuel voucher",
    voucherNote: "= 2 bottles free",
    footer: "A new winner every day · 1 to 30 December",
  },

  // Referral Rush story bonus (owner 2026-12-10; rushStoryCards.js, RushStory.jsx):
  // ready-made Instagram stories; posting one with a tag of `tag` earns +10
  // Rush points once our check is done, once per person. Owner's rule: every
  // story leads with the rewards.
  rushStory: {
    tag: "@fined.personalfinance",
    pill: "WinterArc · 30 Days of Money",
    rewardsKicker: "WIN WHILE YOU LEARN",
    rewardsTitle: "₹55,000 prize pool",
    rewards: ["20 Imagicaa passes", "Free Aguafuel bottles", "Winners every day"],
    codeLabel: "Join with my code",
    linkHint: "Tap the link to join free",
    daysLine: "out of 30",
    aboutTitle: "What is WinterArc?",
    aboutLines: [
      "A free 30-day money challenge by FinEd, 1 to 30 Dec",
      "One short lesson and quiz a day, in plain words",
      "Saving, budgeting, investing and how markets work",
    ],
    winnerPrizes: ["Cash prize", "Aguafuel voucher"],
    dareTop: "Bet you can't",
    dareBottom: "finish Day 1.",
    imagicaaTag: "20 Imagicaa passes",
    aguafuelTag: "Free bottles",
  },

  // Presenting partners, shown side by side at the same level in every
  // "presented by" line, in this order: Imagicaa (prize partner, owner
  // 2026-12-05, listed first by owner's choice) and Aguafuel (2026-11-27).
  // A partner with vouchers: null gets no prize line; an empty voucherReward
  // shows just the count and name.
  // Logos live in public/sponsors/ (logoOnDark for dark backgrounds).
  // `logoScale` sizes a logo against the line's base height, so a tall logo
  // looks as big as a wide one. `vouchersHow` says who gets the prizes; it
  // shows on the rules page only once it is filled in. Each logo links to `url`
  // (new tab, rel="sponsored", UTM-tagged; clicks send GTM sponsor_click).
  // Turn it all off with show.sponsor.
  // Social media partner (owner 2026-12-14): its own line under the
  // presenting partners, never beside them. Set to null to hide it.
  socialPartner: {
    name: "flynt.social",
    url: "https://flynt.social/",
    logo: "/sponsors/flynt-logo.jpg",
  },
  sponsors: [
    {
      name: "Imagicaa",
      url: "https://www.imagicaaworld.com/",
      logo: "/sponsors/imagicaa-logo.png",
      logoOnDark: "/sponsors/imagicaa-logo.png",
      logoScale: 1.75,
      // Owner 2026-12-05: say "20 passes", but no per-pass value on the site
      // (it's inside prizePool), so no voucherReward.
      vouchers: 20,
      voucherName: "Imagicaa passes",
      voucherReward: "",
      vouchersHow: "",
    },
    {
      name: "Aguafuel",
      url: "https://www.aguafuel.com/",
      logo: "/sponsors/aguafuel-logo-black.png",
      logoOnDark: "/sponsors/aguafuel-logo-white.png",
      logoScale: 1,
      vouchers: 50,
      voucherName: "Aguafuel vouchers",
      voucherReward: "2 free bottles of protein water",
      vouchersHow: "",
    },
  ],

  // WhatsApp group for all WinterArc news (owner 2026-12-03). Shown to members
  // on the hub; empty url hides it everywhere.
  whatsappGroup: {
    url: "https://chat.whatsapp.com/CpdcMcyfF7F24mHNYF8qLT",
    title: "Join the WinterArc WhatsApp group",
    text: "All WinterArc news goes here: when each day opens, winners, prizes and any changes.",
    linkText: "WinterArc WhatsApp group",
  },

  // Leaderboard weeks (DECIDED). Days are December dates; Sundays close each week.
  weeks: [
    { label: "Week 1", from: 1, to: 6 },
    { label: "Week 2", from: 7, to: 13 },
    { label: "Week 3", from: 14, to: 20 },
    { label: "Week 4", from: 21, to: 27 },
    { label: "Final stretch", from: 28, to: 30 },
  ],

  // Learning themes (TENTATIVE). These are content blocks, separate from the
  // leaderboard weeks above, so they are never called "Week N" on the page.
  themes: [
    { key: "pf", name: "Personal Finance", from: 1, to: 7 },
    { key: "inv", name: "Investing", from: 8, to: 14 },
    { key: "deep", name: "Understanding Investments", from: 15, to: 21 },
    { key: "plan", name: "Markets and Planning", from: 22, to: 30 },
  ],

  // Day-by-day topics (TENTATIVE). Day 30 is the finale quiz (DECIDED).
  // `short` is the one-word label shown inside the opened door.
  topics: [
    { day: 1, short: "Budgeting", title: "Introduction to Personal Finance", learn: "Money management, income, expenses, savings and budgeting." },
    { day: 2, short: "Banks", title: "Banking Basics", learn: "Savings accounts, FDs, RDs and how banks work." },
    { day: 3, short: "Inflation", title: "Inflation and Compounding", learn: "Inflation, purchasing power, interest and the power of compounding." },
    { day: 4, short: "Credit", title: "Credit Cards and Loans", learn: "Credit cards, credit scores, CIBIL, EMIs and debt." },
    { day: 5, short: "Insurance", title: "Insurance Basics", learn: "Health insurance, life insurance and why insurance matters." },
    { day: 6, short: "Goals", title: "Emergency Funds and Financial Goals", learn: "Saving for emergencies and planning short- and long-term goals." },
    { day: 7, short: "RBI & SEBI", title: "Indian Financial Ecosystem", learn: "RBI, SEBI, AMFI, NSE, BSE and their roles." },
    { day: 8, short: "Investing", title: "Introduction to Investing", learn: "Saving vs investing vs trading, and why people invest." },
    { day: 9, short: "Risk", title: "Risk and Return", learn: "Investment risks, returns, liquidity and a first look at diversification." },
    { day: 10, short: "Stocks", title: "Stock Market Basics", learn: "Stocks, shares, stock exchanges, Nifty, Sensex and IPOs." },
    { day: 11, short: "Mutual funds", title: "Mutual Funds", learn: "What mutual funds are and how they work." },
    { day: 12, short: "SIPs", title: "SIPs and Index Funds", learn: "SIP vs lump sum, active vs passive investing and index funds." },
    { day: 13, short: "Bonds", title: "Fixed Income Investments", learn: "FDs, bonds, government securities and debt funds." },
    { day: 14, short: "Gold", title: "Alternative Investments", learn: "Gold, silver, ETFs, REITs and real estate." },
    { day: 15, short: "Fund picks", title: "Choosing Mutual Funds", learn: "Fund categories, expense ratios, benchmarks and past performance." },
    { day: 16, short: "Fundamentals", title: "Introduction to Fundamental Analysis", learn: "Understanding a company's business, revenue, profit and debt." },
    { day: 17, short: "Statements", title: "Understanding Financial Statements", learn: "A first look at balance sheets, income statements and cash flows." },
    { day: 18, short: "Valuation", title: "Understanding Stock Valuation", learn: "Market cap, P/E ratio, EPS and what makes a stock expensive or cheap." },
    { day: 19, short: "Returns", title: "Investment Returns", learn: "Absolute returns, CAGR, XIRR and comparing investments." },
    { day: 20, short: "Behaviour", title: "Behavioural Finance", learn: "FOMO, panic selling, herd mentality and common mistakes." },
    { day: 21, short: "Scams", title: "Investment Scams and Investor Protection", learn: "Ponzi schemes, misleading returns, frauds and staying safe." },
    { day: 22, short: "Technicals", title: "Introduction to Technical Analysis", learn: "What technical analysis is and how it differs from fundamental analysis." },
    { day: 23, short: "Charts", title: "Understanding Stock Charts", learn: "Candlesticks, OHLC, bullish and bearish moves, and trends." },
    { day: 24, short: "Indicators", title: "Basic Technical Analysis Concepts", learn: "Support, resistance, volume, chart patterns, and a brief look at RSI, MACD and moving averages." },
    { day: 25, short: "Trading", title: "How Stock Market Trading Works", learn: "Demat accounts, brokers, market orders, limit orders and settlement." },
    { day: 26, short: "Portfolio", title: "Portfolio Management", learn: "Asset allocation, diversification and rebalancing." },
    { day: 27, short: "Salary", title: "Your First Salary", learn: "CTC vs in-hand pay, reading a payslip, PF, TDS and saving on salary day." },
    { day: 28, short: "Tax", title: "Taxation for Investors in India", learn: "Income tax basics, capital gains, STCG, LTCG and tax implications." },
    { day: 29, short: "Money plan", title: "Your First Money Plan", learn: "Pocket money, internships, first salary, goals, risk tolerance and a sample asset mix." },
    { day: 30, short: "Finale", title: "Finale Quiz", learn: "One final quiz across all 30 days." },
  ],

  // On/off switches for features the legal check may change
  show: {
    prizes: true,
    referralContest: true,
    streakBonuses: true,
    resets: true,
    referrals: true,
    certificate: true,
    certificatePrice: true,
    sponsor: true,
  },
};

// Cross-selling the course and articles (owner 2026-11-21). Links are site
// paths; change them here and every placement follows. `src` tags each click
// for GTM (winterarc_cross_sell event, and course_start carries it too).
export const CROSS_SELL = {
  bonusPoints: 3, // +3 once a day for an article or module; matches CONTENT_BONUS in winterarc_rules.py
  // One-day trial on 11 Dec only (owner 2026-12-10): points per item, each once
  // per person, after a minimum time, within an hourly limit. Matches
  // CONTENT_ITEMS_FROM_DAY / _TO_DAY, ARTICLE_POINTS, MODULE_POINTS,
  // CONTENT_HOURLY_CAP, ARTICLE_MIN_SHARE and MODULE_MIN_S in
  // winterarc_rules.py; change both together.
  contentPoints: { day: 11, date: "11 Dec", article: 3, module: 10, hourlyCap: 15, articleMinShare: 60, moduleMinMinutes: 3 },
  course: { title: "Basics of Stock Market", href: "/courses/basics-of-stock-market" },
  // "Go deeper" after a day is finished. Only the days listed here get one.
  goDeeper: {
    2: { title: "What Happens to Your Money When a Bank Fails?", href: "/articles/what-happens-to-your-money-when-a-bank-fails" },
    3: { title: "What You Have at 25 That You Won't Have at 35", href: "/articles/what-you-have-at-25-that-you-wont-have-at-35" },
    4: { title: "Should You Always Prepay Your Loan?", href: "/articles/should-you-always-prepay-your-loan" },
    7: { title: "Why Is the RBI Building a Digital Rupee When UPI Already Works?", href: "/articles/rbi-digital-rupee-vs-upi" },
    8: { title: "Basics of Stock Market (course)", href: "/courses/basics-of-stock-market" },
    10: { title: "What Do the Points in Nifty and Sensex Actually Mean?", href: "/articles/what-do-the-points-in-nifty-and-sensex-actually-mean" },
    12: { title: "How Does a Company Actually Get Into the Nifty 50?", href: "/articles/how-nifty-50-selects-companies" },
    16: { title: "How to Research a Company Before You Invest in Its Stock", href: "/articles/how-to-research-a-company-before-investing" },
    17: { title: "How to Read a Company's Profit & Loss Statement", href: "/articles/how-to-read-a-profit-and-loss-statement" },
    18: { title: "Why Is P/E Ratio Such an Important Metric for Investors?", href: "/articles/why-is-p-e-ratio-such-an-important-metric-for-investors" },
    25: { title: "Basics of Stock Market (course)", href: "/courses/basics-of-stock-market" },
    27: { title: "TDS on Salary Explained: Why It's Not an Extra Tax", href: "/articles/why-your-payslip-tds-is-not-extra-tax" },
  },
  // Day 30 finish screen
  finale: {
    title: "You finished WinterArc. You definitely have a finance spark.",
    text: "Keep it going with these:",
    links: [
      { title: "Basics of Stock Market", note: "The full course, with a certificate at the end", href: "/courses/basics-of-stock-market" },
      { title: "All FinEd articles", note: "Short reads on money in the news", href: "/articles" },
    ],
  },
  // Share card milestones (streak lengths; 30 = finished WinterArc)
  shareMilestones: [7, 14, 21, 30],
};

// Phase 2 (owner 2026-12-15): from 16 Dec every point is a FinCoin, spent in
// the FinEd Rewards store; the race (daily ₹100, final top 3) ends with Day 15.
// Matches services/winterarc_coins.py; change both together.
export const PHASE2 = {
  startsAt: "2026-12-16T00:00:00+05:30",
  // Day 15's on-time window closes: the Phase 1 final board is frozen
  phase1FrozenAt: "2026-12-16T12:00:00+05:30",
  coinName: "FinCoins",
  storeName: "FinCoins Store", // not "FinEd Rewards": /rewards is the FinCoins page
  // The store's rewards (prices match migration 030's winterarc_store_items)
  rewards: [
    { key: "shoutout", name: "A LinkedIn shout-out or recommendation from our founders", cost: 300 },
    { key: "aguafuel", name: "Aguafuel voucher, 2 bottles", cost: 500 },
    { key: "cash50", name: "₹50 by UPI, once a week", cost: 750 },
    { key: "certificate", name: "Your WinterArc certificate", cost: 1000 },
    { key: "imagicaa", name: "Imagicaa passes", cost: 1400 },
  ],
  lastPhase1Day: 15,
  // Coin rules (migration 030, owner 15 Dec): full coins within fullHours of a
  // day opening, half after that; at most dailyCap coins a day from answers
  fullHours: 36,
  dailyCap: 170,
  // One-time joining bonus for everyone who joined by 15 Dec, by Phase 1 final
  // rank (migration 030): bigger further down the board, so people who
  // dropped off have a reason to come back
  joiningBonus: [
    { ranks: "1 to 200", coins: 20 },
    { ranks: "201 to 400", coins: 40 },
    { ranks: "401 to 600", coins: 60 },
    { ranks: "601 to 800", coins: 80 },
    { ranks: "801 and below, or not on the board", coins: 100 },
  ],
  earningEnds: "30 Dec",
  storeCloses: "5 Jan",
};
/** Phase 2 has started (16 Dec 00:00 IST). `?phase2=1` previews it earlier. */
export const isPhase2 = () => {
  try {
    if (new URLSearchParams(window.location.search).get("phase2") === "1") return true;
  } catch { /* no window */ }
  return Date.now() >= Date.parse(PHASE2.startsAt);
};

/** Before Day 1 opens. */
export const isBeforeStart = () => Date.now() < Date.parse(WINTERARC.startsAt);
/** After the end of Day 30. */
export const isChallengeOver = () => Date.now() >= Date.parse(WINTERARC.startsAt) + WINTERARC.totalDays * 86400000;

// Partner clubs (E-Cell RBU 2026-11-29, FCC VJTI 2026-11-30): same perks each.
// key = the "How did you hear" answer (backend services/winterarc_ecp.py).
//   label  on the join form    name  on boards and admin    list  whose member list
export const PARTNERS = [
  { key: "ecell_rbu", label: "E Cell, RBU", name: "E-Cell RBU", list: "E-Cell's" },
  { key: "fcc_vjti", label: "FCC, VJTI", name: "FCC VJTI", list: "FCC's" },
];
export const partnerOf = (key) => PARTNERS.find((p) => p.key === key) || null;

// How ties are broken (owner 2026-12-01; migration 020 ranks the boards in
// exactly this order; migration 027 adds the 11 Dec draw). `day` is a day's
// board, `board` the weekly and final ones.
export const TIE_BREAKS = {
  day: ["more points", "everyone on the same points shares one rank", "a tie for a prize is settled by a random draw"],
  board: [
    "more points",
    "more points from questions (not referrals or bonuses)",
    "more questions right on the first try",
    "more days finished on time",
    "whoever reached that score first",
  ],
};

// The referral contest running right now, if any (checked when the page loads)
export const CURRENT_REFERRAL_CONTEST = WINTERARC.show.referralContest
  ? WINTERARC.referralContests.find((c) => Date.now() < Date.parse(c.endsAt)) || null
  : null;
export const REFERRAL_CONTEST_OPEN = !!CURRENT_REFERRAL_CONTEST;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Facts about challenge day n (1 to 30): its date, weekday and leaderboard week. */
export function dayInfo(n) {
  const date = new Date(Date.UTC(2026, 11, n));
  const weekday = WEEKDAYS[date.getUTCDay()];
  const week = WINTERARC.weeks.find((w) => n >= w.from && n <= w.to);
  return {
    n,
    label: `${n} Dec`,
    weekday,
    week: week?.label,
    cutoff: n === week?.to,
    finale: n === WINTERARC.totalDays,
  };
}

/**
 * A WinterArc link to share, with campaign tags so analytics can tell where a
 * visit came from. `source`: where it is posted (whatsapp, link, native).
 * `medium`: what kind of share it is (invite, streak_share). `code`: the
 * sharer's invite code, kept as ?ref= so referrals still count.
 */
export function winterarcLink({ code, source, medium } = {}) {
  const params = new URLSearchParams();
  if (code) params.set("ref", code);
  if (source) params.set("utm_source", source);
  if (medium) params.set("utm_medium", medium);
  params.set("utm_campaign", "winterarc");
  return `https://myfined.com/winterarc?${params.toString()}`;
}
