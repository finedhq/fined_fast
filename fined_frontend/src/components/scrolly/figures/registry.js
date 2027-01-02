// Signature figures (hybrid model, layer 3): one component per visual,
// chosen by a narrative card's `figure.kind`.
//
// To add a figure: build its component in this folder, add one entry below,
// and add the same kind to FigureKind + FIGURE_STEP_COUNTS in
// fined_backend/app/models/card_data.py. The admin's figure dropdown and step
// counts read from this list. If a second module needs the same *kind* of
// visual, turn it into a data-driven figure instead of copying it.
//
// `steps`: the figure reacts to the step's position, so it is built for a
// fixed number of steps. `component` is loaded only when a chapter uses it.
// `stepNotes(state)` (optional): live lines the figure adds under a step,
// by step position — e.g. the basket's "You guessed ₹…" after the reveal.
//
// A figure component receives { step, direction, steps, state, onState,
// config }: the active step's position (undefined before the reader reaches
// it), the card's steps, this chapter's saved state (incl. tap-guess answers
// in state.guesses), a callback to save more, and the entry's `config`.
//
// Reusable figures (Module 2 on): OwnershipGrid, Bars and LiquidationQueue
// draw whatever their `config` says, and Handoff switches from one to another
// part-way through a chapter. A new chapter using them = a new entry here with
// its own config (numbers in e.g. module2Figures.js) — no new component.
// TradeMap (Module 4 on) and OrderBook (Module 6 on) take their step count
// from their config: `steps` below is the length of the config's step list.
import { lazy } from "react";
import { revealNote } from "./figureMath";
import { M2_CH1_GRID, M2_CH2_BARS, M2_CH3_GRID, M2_CH3_QUEUE } from "./module2Figures";
import { M3_CH1_BARS, M3_CH2_RULEBOOK, M3_CH3_VAULT } from "./module3Figures";
import { M4_CH1_MAP, M4_CH2_MAP, M4_CH3_MAP, M4_CH3_ORDER } from "./module4Figures";
import { M5_CH1_MAP, M5_CH2_MAP, M5_CH3_GRID } from "./module5Figures";
import { M6_CH1_BOOK, M6_CH2_BOOK, M6_CH3_BARS } from "./module6Figures";
import { M7_CH1_BOOK, M7_CH2_BOOK, M7_CH3_BOOK } from "./module7Figures";
import { M8_CH1_BARS, M8_CH2_GRID, M8_CH3_CHART } from "./module8Figures";
import { M9_CH1_MAP, M9_CH1_ORDER, M9_CH2_MAP, M9_CH3_MAP } from "./module9Figures";
import { M10_CH1_CHART, M10_CH2_CHART, M10_CH3_MAP } from "./module10Figures";
import { M11_CH1_BARS, M11_CH2_BARS, M11_CH3_MAP } from "./module11Figures";
import { WA1_CH1_STACK, WA1_CH2_CHART, WA1_CH3_STACK } from "./winterarcDay01Figures";
import { WA2_CH1_MAP, WA2_CH2_ACCOUNTS } from "./winterarcDay02Figures";
import { WA3_CH1_THALI, WA3_CH2_GROWTH } from "./winterarcDay03Figures";
import { WA4_CH1_EMI, WA4_CH2_CARD, WA4_CH3_MAP } from "./winterarcDay04Figures";
import { WA5_CH1_POOL, WA5_CH2_CLAIM, WA5_CH3_SHIELD } from "./winterarcDay05Figures";
import { WA6_CH1_DECK, WA6_CH2_FUND, WA6_CH3_GOALS } from "./winterarcDay06Figures";
import { WA7_CH1_CITY, WA7_CH2_ROUTES, WA7_CH3_DESK, WA7V2_CH1_CITY, WA7V2_CH2_ROUTES, WA7V2_CH3_DESK } from "./winterarcDay07Figures";
import { WA8_CH1_DOORS, WA8_CH2_OWNER, WA8_CH3_TIME } from "./winterarcDay08Figures";
import { WA9_CH1_CLOUD, WA9_CH2_RISKS, WA9_CH3_BASKETS } from "./winterarcDay09Figures";
import { WA9V2_CH1_REPLAY, WA9V2_CH2_SCENES, WA9V2_CH3_NEWS } from "./winterarcDay09v2Figures";
import { WA10_CH1_SLICE, WA10_CH2_IPO, WA10_CH3_INDEX } from "./winterarcDay10Figures";
import { WA10V2_CH1_KULHAD, WA10V2_CH2_IPO, WA10V2_CH3_INDEX } from "./winterarcDay10v2Figures";
import { WA11V2_CH1_POOL, WA11V2_CH2_HOUSE, WA11V2_CH3_SHELF } from "./winterarcDay11v2Figures";
import { WA15V2_CH1_RACE, WA15V2_CH2_SHEET, WA15V2_CH3_RIDE } from "./winterarcDay15v2Figures";
import { WA16V2_CH1_CUP, WA16V2_CH2_MOAT, WA16V2_CH3_DEBT } from "./winterarcDay16v2Figures";
import { WA17V2_CH1_PNL, WA17V2_CH2_BALANCE, WA17V2_CH3_CASH } from "./winterarcDay17v2Figures";
import { WA18V2_CH1_EPS, WA18V2_CH2_PE, WA18V2_CH3_TRAP } from "./winterarcDay18v2Figures";
import { WA19V2_CH1_CLOCK, WA19V2_CH2_SIP, WA19V2_CH3_FAIR } from "./winterarcDay19v2Figures";
import { WA20V2_CH1_CHAT, WA20V2_CH2_HERD, WA20V2_CH3_BIAS } from "./winterarcDay20v2Figures";
import { WA21V2_CH1_PONZI, WA21V2_CH2_INBOX, WA21V2_CH3_VERIFY } from "./winterarcDay21v2Figures";
import { WA22V2_CH1_LENS } from "./winterarcDay22v2Figures";
import { WA22V3_CH0_INTRO, WA22V3_CH2_LIVE, WA22V3_CH3_LIVE, WA23V3_CH2_WEEK, WA23V3_CH3_TREND, WA24V3_CH1_LEVELS, WA24V3_CH2_AVERAGE, WA24V3_CH3_PLAN } from "./liveChartConfigs";
import { WA23V2_CH1_CANDLE } from "./winterarcDay23v2Figures";
import { WA25V2_CH1_KEYS, WA25V2_CH2_ORDERS, WA25V2_CH3_SETTLE } from "./winterarcDay25v2Figures";
import { WA26V2_CH1_PIE, WA26V2_CH2_DRIFT, WA26V2_CH3_MIX } from "./winterarcDay26v2Figures";
import { WA27V2_CH1_CTC, WA27V2_CH2_SLIP, WA27V2_CH3_AUTO } from "./winterarcDay27v2Figures";
import { WA28V2_CH1_STAIRS, WA28V2_CH2_CLOCK, WA28V2_CH3_JARS } from "./winterarcDay28v2Figures";
import { WA29V2_CH1_PAGE, WA29V2_CH2_PATHS, WA29V2_CH3_BUILDER } from "./winterarcDay29v2Figures";
import { TA1M1_CH1, TA1M1_CH2, TA1M1_CH3, TA1M1_CH4 } from "./taC1M1Figures";
import { TA1M2_CH1, TA1M2_CH2, TA1M2_CH3, TA1M2_CH4 } from "./taC1M2Figures";
import { TA1M3_CH1, TA1M3_CH2, TA1M3_CH3, TA1M3_CH4, TA1M3_CH5 } from "./taC1M3Figures";
import { TA1M4_CH1, TA1M4_CH2, TA1M4_CH3, TA1M4_CH4 } from "./taC1M4Figures";
import { TA1M5_CH1, TA1M5_CH2, TA1M5_CH3, TA1M5_CH4, TA1M5_CH5 } from "./taC1M5Figures";
import { TA1M6_CH1, TA1M6_CH2, TA1M6_CH3, TA1M6_CH4, TA1M6_CH5 } from "./taC1M6Figures";
import { TA1M7_CH1, TA1M7_CH2, TA1M7_CH3, TA1M7_CH4, TA1M7_CH5 } from "./taC1M7Figures";
import { TA1M8_CH1, TA1M8_CH2, TA1M8_CH3, TA1M8_CH4, TA1M8_CH5 } from "./taC1M8Figures";
import { WA14V2_CH1_GOLD, WA14V2_CH2_LOCKS, WA14V2_CH3_BATTLE } from "./winterarcDay14v2Figures";
import { WA13V2_CH1_LEND, WA13V2_CH2_SEESAW, WA13V2_CH3_THREE } from "./winterarcDay13v2Figures";
import { WA12V2_CH1_SIP, WA12V2_CH2_STARS, WA12V2_CH3_COPY } from "./winterarcDay12v2Figures";
import { WA11_CH1_FUND, WA11_CH2_VAULT, WA11_CH3_MENU } from "./winterarcDay11Figures";
import { WA12_CH1_SIP, WA12_CH2_MANAGERS, WA12_CH3_INDEX_FUND } from "./winterarcDay12Figures";
import { WA13_CH1_BOND, WA13_CH2_SEESAW, WA13_CH3_LENDERS } from "./winterarcDay13Figures";
import { WA14_CH1_GOLD, WA14_CH2_LOCKS, WA14_CH3_BATTLE } from "./winterarcDay14Figures";
import { TRY_CANDLE, TRY_CHAT, TRY_INBOX, TRY_ORDERS } from "../../../pages/TryModule/story/tryFigures";
import { WA15_CH1_TABLE, WA15_CH2_PLANS, WA15_CH3_RIDE } from "./winterarcDay15Figures";

export const FIGURES = {
  shrinking_basket_predict: {
    label: "Shrinking basket (guess slider) — Module 1 §1",
    steps: 4,
    component: lazy(() => import("./ShrinkingBasket")),
    stepNotes: (state) => ({ 2: state.revealedGuess != null ? revealNote(state.revealedGuess) : "" }),
  },
  two_ledgers_payoff_drag: {
    label: "Two ledgers (payoff drag) — Module 1 §2",
    steps: 4,
    component: lazy(() => import("./TwoLedgers")),
  },
  two_rooms_money_flow: {
    label: "Two rooms (money flow) — Module 1 §3",
    steps: 4,
    component: lazy(() => import("./TwoRooms")),
  },
  ownership_grid_one_share: {
    label: "Ownership grid: one share of 1,000 — Module 2 §1",
    steps: 4,
    component: lazy(() => import("./OwnershipGrid")),
    config: M2_CH1_GRID,
  },
  bars_price_vs_size: {
    label: "Bars: share price vs company size — Module 2 §2",
    steps: 4,
    component: lazy(() => import("./Bars")),
    config: M2_CH2_BARS,
  },
  ownership_grid_rights_queue: {
    label: "Ownership grid → who gets paid first — Module 2 §3",
    steps: 4,
    component: lazy(() => import("./Handoff")),
    config: {
      at: 3,
      before: { figure: "ownership_grid", config: M2_CH3_GRID },
      after: { figure: "liquidation_queue", config: M2_CH3_QUEUE },
    },
  },
  bars_who_trades: {
    label: "Bars: who trades on the market — Module 3 §1",
    steps: 4,
    component: lazy(() => import("./Bars")),
    config: M3_CH1_BARS,
  },
  rulebook_switch: {
    label: "Rulebook switch (OFF / ON) — Module 3 §2",
    steps: 3,
    component: lazy(() => import("./RulebookSwitch")),
    config: M3_CH2_RULEBOOK,
  },
  vault_preview: {
    label: "Vault preview (where shares live) — Module 3 §3",
    steps: 4,
    component: lazy(() => import("./VaultPreview")),
    config: M3_CH3_VAULT,
  },
  trade_map_accounts: {
    label: "Trade map: three accounts — Module 4 §1",
    steps: M4_CH1_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M4_CH1_MAP,
  },
  trade_map_brokers: {
    label: "Trade map: same exchange, different doors — Module 4 §2",
    steps: M4_CH2_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M4_CH2_MAP,
  },
  trade_map_settlement: {
    label: "Trade map → put it in order (3.3) → map — Module 4 §3",
    steps: M4_CH3_MAP.steps.length,
    component: lazy(() => import("./Handoff")),
    config: {
      at: 2,
      until: 3,
      before: { figure: "trade_map", config: M4_CH3_MAP },
      after: { figure: "liquidation_queue", config: M4_CH3_ORDER },
    },
  },
  trade_map_going_public: {
    label: "Trade map: from a few backers to the public — Module 5 §1",
    steps: M5_CH1_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M5_CH1_MAP,
  },
  trade_map_ipo_steps: {
    label: "Trade map: offer document to allotment — Module 5 §2",
    steps: M5_CH2_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M5_CH2_MAP,
  },
  ownership_grid_two_ways: {
    label: "Ownership grid: new shares vs owners selling — Module 5 §3",
    steps: M5_CH3_GRID.steps.length,
    component: lazy(() => import("./OwnershipGrid")),
    config: M5_CH3_GRID,
  },
  order_book_two_prices: {
    label: "Order book: bids, asks and the gap — Module 6 §1",
    steps: M6_CH1_BOOK.steps.length,
    component: lazy(() => import("./OrderBook")),
    config: M6_CH1_BOOK,
  },
  order_book_moves: {
    label: "Order book: an order walks the price (drag) — Module 6 §2",
    steps: M6_CH2_BOOK.steps.length,
    component: lazy(() => import("./OrderBook")),
    config: M6_CH2_BOOK,
  },
  bars_hoped_vs_actual: {
    label: "Bars: hoped for vs actual profit growth — Module 6 §3",
    steps: M6_CH3_BARS.views.length,
    component: lazy(() => import("./Bars")),
    config: M6_CH3_BARS,
  },
  order_book_your_order: {
    label: "Order book: Arjun's order ticket — Module 7 §1",
    steps: M7_CH1_BOOK.steps.length,
    component: lazy(() => import("./OrderBook")),
    config: M7_CH1_BOOK,
  },
  order_book_two_ways: {
    label: "Order book: market vs limit (limit-price drag) — Module 7 §2",
    steps: M7_CH2_BOOK.steps.length,
    component: lazy(() => import("./OrderBook")),
    config: M7_CH2_BOOK,
  },
  order_book_what_next: {
    label: "Order book: waits, lapses, part-fills, settles — Module 7 §3",
    steps: M7_CH3_BOOK.steps.length,
    component: lazy(() => import("./OrderBook")),
    config: M7_CH3_BOOK,
  },
  bars_market_scoreboard: {
    label: "Bars: the index as a scoreboard — Module 8 §1",
    steps: M8_CH1_BARS.views.length,
    component: lazy(() => import("./Bars")),
    config: M8_CH1_BARS,
  },
  ownership_grid_profit_shared: {
    label: "Ownership grid: dividend, split (drag), bonus — Module 8 §2",
    steps: M8_CH2_GRID.steps.length,
    component: lazy(() => import("./OwnershipGrid")),
    config: M8_CH2_GRID,
  },
  line_chart_tiffin_year: {
    label: "Line chart: a made-up year, tap its parts — Module 8 §3",
    steps: M8_CH3_CHART.steps.length,
    component: lazy(() => import("./LineChart")),
    config: M8_CH3_CHART,
  },
  trade_map_rbi_ripple: {
    label: "Trade map → put the ripple in order (1.3) → map — Module 9 §1",
    steps: M9_CH1_MAP.steps.length,
    component: lazy(() => import("./Handoff")),
    config: { at: 2, until: 3, before: { figure: "trade_map", config: M9_CH1_MAP }, after: { figure: "liquidation_queue", config: M9_CH1_ORDER } },
  },
  trade_map_budget: {
    label: "Trade map: a Budget change lands unevenly — Module 9 §2",
    steps: M9_CH2_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M9_CH2_MAP,
  },
  trade_map_world: {
    label: "Trade map: US rates and oil reach India — Module 9 §3",
    steps: M9_CH3_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M9_CH3_MAP,
  },
  line_chart_nifty_ride: {
    label: "Line chart: Nifty 50 since 1995, the average and the ride — Module 10 §1",
    steps: M10_CH1_CHART.steps.length,
    component: lazy(() => import("./LineChart")),
    config: M10_CH1_CHART,
  },
  line_chart_end_of_2007: {
    label: "Line chart: from the end of 2007 (time-horizon drag) — Module 10 §2",
    steps: M10_CH2_CHART.steps.length,
    component: lazy(() => import("./LineChart")),
    config: M10_CH2_CHART,
  },
  trade_map_money_homes: {
    label: "Trade map: six places money can live — Module 10 §3",
    steps: M10_CH3_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M10_CH3_MAP,
  },
  bars_two_questions: {
    label: "Bars: how big a fall? (drag) and how long can it wait — Module 11 §1",
    steps: M11_CH1_BARS.views.length,
    component: lazy(() => import("./Bars")),
    config: M11_CH1_BARS,
  },
  bars_fair_yardstick: {
    label: "Bars: compare like with like — Module 11 §2",
    steps: M11_CH2_BARS.views.length,
    component: lazy(() => import("./Bars")),
    config: M11_CH2_BARS,
  },
  trade_map_course_parts: {
    label: "Trade map: the course in four parts — Module 11 §3",
    steps: M11_CH3_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: M11_CH3_MAP,
  },
  // WinterArc Day 1 (StackBars: stacked pieces, the reader's own sort)
  stack_bars_arjun_month: {
    label: "Stacked bars: money in, money out, left over — WinterArc Day 1 §1",
    steps: WA1_CH1_STACK.views.length,
    component: lazy(() => import("./StackBars")),
    config: WA1_CH1_STACK,
  },
  line_chart_save_first: {
    label: "Line chart: save what's left vs save first (choose an amount) — WinterArc Day 1 §2",
    steps: WA1_CH2_CHART.steps.length,
    component: lazy(() => import("./LineChart")),
    config: WA1_CH2_CHART,
  },
  stack_bars_needs_wants: {
    label: "Stacked bars: sort needs and wants, then 50/30/20 — WinterArc Day 1 §3",
    steps: WA1_CH3_STACK.views.length,
    component: lazy(() => import("./StackBars")),
    config: WA1_CH3_STACK,
  },
  // WinterArc Days 2–4: one picture per idea, something to tap at each step
  trade_map_wa2_bank: {
    label: "Trade map: money travels savers → bank → borrowers → interest back — WinterArc Day 2 §1",
    steps: WA2_CH1_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: WA2_CH1_MAP,
  },
  accounts_wa2: {
    label: "Account cards: pay by UPI, break an FD, fill an RD — WinterArc Day 2 §2",
    steps: 4,
    component: lazy(() => import("./AccountCards")),
    config: WA2_CH2_ACCOUNTS,
  },
  thali_wa3: {
    label: "Thali and ₹100 note: price tags, a guess, 100 thalis, the RBI dial — WinterArc Day 3 §1",
    steps: 4,
    component: lazy(() => import("./ThaliPlate")),
    config: WA3_CH1_THALI,
  },
  growth_lanes_wa3: {
    label: "Coin piles: simple vs compound year by year, Asha vs Dev race — WinterArc Day 3 §2",
    steps: 4,
    component: lazy(() => import("./GrowthLanes")),
    config: WA3_CH2_GROWTH,
  },
  emi_calendar_wa4: {
    label: "EMI calendar: borrow, pick a length, see the interest in each EMI — WinterArc Day 4 §1",
    steps: 3,
    component: lazy(() => import("./EmiCalendar")),
    config: WA4_CH1_EMI,
  },
  card_statement_wa4: {
    label: "Card statement: pay it, the minimum, a 90-month fast-forward — WinterArc Day 4 §2",
    steps: 4,
    component: lazy(() => import("./CardStatement")),
    config: WA4_CH2_CARD,
  },
  trade_map_wa4_credit_record: {
    label: "Trade map: your record travels to a lender's score — WinterArc Day 4 §3",
    steps: WA4_CH3_MAP.steps.length,
    component: lazy(() => import("./TradeMap")),
    config: WA4_CH3_MAP,
  },
  // College course, Week 6 (local sample, pages/CollegeCourse)
  pool_cc6: {
    label: "College W6 A1: the hostel pool",
    steps: 5,
    component: lazy(() => import("./Cc6Pool")),
  },
  claim_cc6: {
    label: "College W6 A2: the claim machine",
    steps: 7,
    component: lazy(() => import("./Cc6Claim")),
  },
  bigbill_cc6: {
    label: "College W6 A3: a bill bigger than the cover",
    steps: 3,
    component: lazy(() => import("./Cc6BigBill")),
  },
  shield_cc6: {
    label: "College W6 A4: what is worth insuring",
    steps: 5,
    component: lazy(() => import("./Cc6Shield")),
  },
  policy_cc6: {
    label: "College W6 B1: the policy summary",
    steps: 5,
    component: lazy(() => import("./Cc6Policy")),
  },
  form_cc6: {
    label: "College W6 B2: the form and the nominee",
    steps: 4,
    component: lazy(() => import("./Cc6Form")),
  },
  claimday_cc6: {
    label: "College W6 B3: claim day",
    steps: 5,
    component: lazy(() => import("./Cc6ClaimDay")),
  },
  ladder_cc6: {
    label: "College W6 B4: a refused claim",
    steps: 4,
    component: lazy(() => import("./Cc6Ladder")),
  },
  // WinterArc Days 5–7: a game in every chapter (spec of 26 Nov)
  pool_wa5: {
    label: "The Pool: guess the share, join or go solo, play 5 years — WinterArc Day 5 §1",
    steps: 5,
    component: lazy(() => import("./PoolSim")),
    config: WA5_CH1_POOL,
  },
  claim_wa5: {
    label: "Claim Machine: a bill cut clause by clause, sandbox, waiting period — WinterArc Day 5 §2",
    steps: 7,
    component: lazy(() => import("./ClaimMachine")),
    config: WA5_CH2_CLAIM,
  },
  shield_wa5: {
    label: "Shield Loadout: sort risks, 2×2 reveal, your shield, rights passport — WinterArc Day 5 §3",
    steps: 5,
    component: lazy(() => import("./ShieldLoadout")),
    config: WA5_CH3_SHIELD,
  },
  shock_deck_wa6: {
    label: "Shock Deck: a year of surprises with the buffer you chose — WinterArc Day 6 §1",
    steps: 6,
    component: lazy(() => import("./ShockDeck")),
    config: WA6_CH1_DECK,
  },
  fund_sizer_wa6: {
    label: "Fund sizer: your jar, months and monthly saving, notches — WinterArc Day 6 §2",
    steps: 3,
    component: lazy(() => import("./FundSizer")),
    config: WA6_CH2_FUND,
  },
  goal_forge_wa6: {
    label: "Goal Forge: wishes into plans that fit your spare money — WinterArc Day 6 §3",
    steps: 5,
    component: lazy(() => import("./GoalForge")),
    config: WA6_CH3_GOALS,
  },
  city_wa7: {
    label: "Money City: sort players onto referees, AMFI, the whistle — WinterArc Day 7 §1",
    steps: 5,
    component: lazy(() => import("./CityMap")),
    config: WA7_CH1_CITY,
  },
  routes_wa7: {
    label: "Follow Arjun's day: three money routes, three referees — WinterArc Day 7 §2",
    steps: 4,
    component: lazy(() => import("./RouteDay")),
    config: WA7_CH2_ROUTES,
  },
  complaints_wa7: {
    label: "Complaint Router: route tickets up the escalation ladders — WinterArc Day 7 §3",
    steps: 6,
    component: lazy(() => import("./ComplaintDesk")),
    config: WA7_CH3_DESK,
  },
  // Day 7 v2 (mock): rebuilt on what Days 1–6 taught; the desk is graded
  city_wa7v2: {
    label: "Money City v2: sort places onto referees, NPCI, the fake banner — WinterArc Day 7 §1",
    steps: 5,
    component: lazy(() => import("./CityMap")),
    config: WA7V2_CH1_CITY,
  },
  routes_wa7v2: {
    label: "Follow Arjun's day v2: chai, insurance, EMI — WinterArc Day 7 §2",
    steps: 4,
    component: lazy(() => import("./RouteDay")),
    config: WA7V2_CH2_ROUTES,
  },
  complaints_wa7v2: {
    label: "Complaint desk v2: graded tickets, two ladders — WinterArc Day 7 §3",
    steps: 6,
    component: lazy(() => import("./ComplaintDesk")),
    config: WA7V2_CH3_DESK,
  },
  // WinterArc Days 8–15: a game in every chapter (specs of 26 Nov)
  door_sim_wa8: {
    label: "Three doors: save, invest or trade ₹10,000 for ten years — WinterArc Day 8 §1",
    steps: 5,
    component: lazy(() => import("./DoorSim")),
    config: WA8_CH1_DOORS,
  },
  owner_lender_wa8: {
    label: "Owner or lender: sort the returns, follow the money, who's paid first — WinterArc Day 8 §2",
    steps: 3,
    component: lazy(() => import("./OwnerLender")),
    config: WA8_CH2_OWNER,
  },
  time_machine_wa8: {
    label: "Time machine: starting at 21 vs 31, the cost of waiting — WinterArc Day 8 §3",
    steps: 3,
    component: lazy(() => import("./TimeMachine")),
    config: WA8_CH3_TIME,
  },
  spread_cloud_wa9: {
    label: "The spread: 100 possible years, roll a year, add time — WinterArc Day 9 §1",
    steps: 4,
    component: lazy(() => import("./SpreadCloud")),
    config: WA9_CH1_CLOUD,
  },
  name_risk_wa9: {
    label: "Name that risk: six situations, six shields, the riskometer — WinterArc Day 9 §2",
    steps: 3,
    component: lazy(() => import("./NameRisk")),
    config: WA9_CH2_RISKS,
  },
  baskets_wa9: {
    label: "Eggs and baskets: build a basket, news hits, range by size, the trap — WinterArc Day 9 §3",
    steps: 4,
    component: lazy(() => import("./Baskets")),
    config: WA9_CH3_BASKETS,
  },
  replay_wa9v2: {
    label: "Replay 10 years: an FD and a shares fund race, the reel's 40% year, the fee jar — WinterArc Day 9 v2 §1",
    steps: 4,
    component: lazy(() => import("./Replay")),
    config: WA9V2_CH1_REPLAY,
  },
  scenes_wa9v2: {
    label: "Six ways money goes wrong: flip cards, shields, the riskometer — WinterArc Day 9 v2 §2",
    steps: 3,
    component: lazy(() => import("./RiskScenes")),
    config: WA9V2_CH2_SCENES,
  },
  newsroom_wa9v2: {
    label: "The reel's tip or a basket: run the year, four baskets, one cause — WinterArc Day 9 v2 §3",
    steps: 4,
    component: lazy(() => import("./Newsroom")),
    config: WA9V2_CH3_NEWS,
  },
  share_slicer_wa10: {
    label: "Slice the company: shares, raising money, market cap — WinterArc Day 10 §1",
    steps: 4,
    component: lazy(() => import("./ShareSlicer")),
    config: WA10_CH1_SLICE,
  },
  ipo_drum_wa10: {
    label: "The IPO lottery: two lanes, apply, the drum, listing day — WinterArc Day 10 §2",
    steps: 4,
    component: lazy(() => import("./IpoDrum")),
    config: WA10_CH2_IPO,
  },
  index_builder_wa10: {
    label: "The FinEd Five: weights, move the market, free float — WinterArc Day 10 §3",
    steps: 4,
    component: lazy(() => import("./IndexBuilder")),
    config: WA10_CH3_INDEX,
  },
  kulhad_wa10v2: {
    label: "What is a share: slice Kulhad, sell new shares, ₹50 vs ₹400, the route to demat — WinterArc Day 10 v2 §1",
    steps: 4,
    component: lazy(() => import("./KulhadSlicer")),
    config: WA10V2_CH1_KULHAD,
  },
  ipoday_wa10v2: {
    label: "IPO day: whose pocket, three days of bids, the draw, listing day — WinterArc Day 10 v2 §2",
    steps: 4,
    component: lazy(() => import("./IpoDay")),
    config: WA10V2_CH2_IPO,
  },
  scoreboard_wa10v2: {
    label: "What the market means: the FinEd Five bubbles, guess, move it to 1,050, free float — WinterArc Day 10 v2 §3",
    steps: 4,
    component: lazy(() => import("./Scoreboard")),
    config: WA10V2_CH3_INDEX,
  },
  pool_wa11v2: {
    label: "How a fund works: pool the money, NAV, Arjun joins, ₹10 vs ₹100 NAV — WinterArc Day 11 v2 §1",
    steps: 4,
    component: lazy(() => import("./FundPool")),
    config: WA11V2_CH1_POOL,
  },
  house_wa11v2: {
    label: "Who holds the money: five roles, the vault, the leaky tank — WinterArc Day 11 v2 §2",
    steps: 3,
    component: lazy(() => import("./FundHouse")),
    config: WA11V2_CH2_HOUSE,
  },
  shelf_wa11v2: {
    label: "Which kind of fund: the shelf, the riskometer, direct vs regular — WinterArc Day 11 v2 §3",
    steps: 3,
    component: lazy(() => import("./FundShelf")),
    config: WA11V2_CH3_SHELF,
  },
  unit_shop_wa11: {
    label: "Run a fund: pool, NAV, a late joiner, ₹10 vs ₹100 NAV — WinterArc Day 11 §1",
    steps: 4,
    component: lazy(() => import("./UnitShop")),
    config: WA11_CH1_FUND,
  },
  fund_vault_wa11: {
    label: "Who holds your money: five roles, the vault, the leaking bucket — WinterArc Day 11 §2",
    steps: 3,
    component: lazy(() => import("./FundVault")),
    config: WA11_CH2_VAULT,
  },
  fund_menu_wa11: {
    label: "The menu: jobs to fund types, the riskometer, two taps — WinterArc Day 11 §3",
    steps: 3,
    component: lazy(() => import("./FundMenu")),
    config: WA11_CH3_MENU,
  },
  sip_wa12v2: {
    label: "The monthly habit: a SIP year, keep or pause, SIP vs lump sum, a rising year — WinterArc Day 12 v2 §1",
    steps: 4,
    component: lazy(() => import("./SipYear")),
    config: WA12V2_CH1_SIP,
  },
  stars_wa12v2: {
    label: "Pick the star: costs race, last year's leaderboard, next year reshuffles — WinterArc Day 12 v2 §2",
    steps: 3,
    component: lazy(() => import("./StarBoard")),
    config: WA12V2_CH2_STARS,
  },
  copy_wa12v2: {
    label: "Copy the index: split ₹1,000, the index change, tracking difference — WinterArc Day 12 v2 §3",
    steps: 3,
    component: lazy(() => import("./IndexCopy")),
    config: WA12V2_CH3_COPY,
  },
  sip_sim_wa12: {
    label: "The monthly habit: unit buckets, keep or pause, SIP vs lump sum — WinterArc Day 12 §1",
    steps: 4,
    component: lazy(() => import("./SipSim")),
    config: WA12_CH1_SIP,
  },
  manager_pick_wa12: {
    label: "Pick the star: back a manager, the reshuffle, SPIVA — WinterArc Day 12 §2",
    steps: 4,
    component: lazy(() => import("./ManagerPick")),
    config: WA12_CH2_MANAGERS,
  },
  index_fund_wa12: {
    label: "Copy the index: same weights, an index change, the gap — WinterArc Day 12 §3",
    steps: 3,
    component: lazy(() => import("./IndexFund")),
    config: WA12_CH3_INDEX_FUND,
  },
  lend_wa13v2: {
    label: "Be the lender: lend ₹10,000, five coupons, Volt's 11%, the rating ladder — WinterArc Day 13 v2 §1",
    steps: 4,
    component: lazy(() => import("./BondLend")),
    config: WA13V2_CH1_LEND,
  },
  seesaw_wa13v2: {
    label: "The seesaw: rates rise, set your price, longer swings more — WinterArc Day 13 v2 §2",
    steps: 3,
    component: lazy(() => import("./RateSeesaw")),
    config: WA13V2_CH2_SEESAW,
  },
  lenders_wa13v2: {
    label: "Three ways to lend: rate day, the comparison card, jobs — WinterArc Day 13 v2 §3",
    steps: 3,
    component: lazy(() => import("./LendThree")),
    config: WA13V2_CH3_THREE,
  },
  bond_card_wa13: {
    label: "Be the lender: buy a bond, collect, risk and ratings — WinterArc Day 13 §1",
    steps: 4,
    component: lazy(() => import("./BondCard")),
    config: WA13_CH1_BOND,
  },
  bond_seesaw_wa13: {
    label: "The seesaw: sell your bond, longer swings more, rates fall — WinterArc Day 13 §2",
    steps: 4,
    component: lazy(() => import("./BondSeesaw")),
    config: WA13_CH2_SEESAW,
  },
  three_lenders_wa13: {
    label: "Rate-rise day: FD, bond, debt fund, compare, your read — WinterArc Day 13 §3",
    steps: 3,
    component: lazy(() => import("./ThreeLenders")),
    config: WA13_CH3_LENDERS,
  },
  gold_wa14v2: {
    label: "Four ways to buy gold: counters, the scale, safety nets, what gold pays — WinterArc Day 14 v2 §1",
    steps: 4,
    component: lazy(() => import("./GoldRoutes")),
    config: WA14V2_CH1_GOLD,
  },
  locks_wa14v2: {
    label: "The locked boxes: open PPF/EPF/NPS, the age slider, who sets the return — WinterArc Day 14 v2 §2",
    steps: 3,
    component: lazy(() => import("./LockBoxes")),
    config: WA14V2_CH2_LOCKS,
  },
  cards_wa14v2: {
    label: "Card battle: flat vs REIT, five challenges, the final round — WinterArc Day 14 v2 §3",
    steps: 3,
    component: lazy(() => import("./DeckBattle")),
    config: WA14V2_CH3_BATTLE,
  },
  gold_counter_wa14: {
    label: "Four ways to buy gold: guess, weigh, shields, silver and SGBs — WinterArc Day 14 §1",
    steps: 4,
    component: lazy(() => import("./GoldCounter")),
    config: WA14_CH1_GOLD,
  },
  lock_timeline_wa14: {
    label: "The locked boxes: open them, place them, who sets the return — WinterArc Day 14 §2",
    steps: 3,
    component: lazy(() => import("./LockTimeline")),
    config: WA14_CH2_LOCKS,
  },
  card_battle_wa14: {
    label: "Card battle: property, five challenges, the final round, your deck — WinterArc Day 14 §3",
    steps: 4,
    component: lazy(() => import("./CardBattle")),
    config: WA14_CH3_BATTLE,
  },
  race_wa15v2: {
    label: "The wrong race: last year's returns, two lanes, benchmark finish lines, five years — WinterArc Day 15 v2 §1",
    steps: 4,
    component: lazy(() => import("./RaceLanes")),
    config: WA15V2_CH1_RACE,
  },
  sheet_wa15v2: {
    label: "Read the factsheet: its lines, the returns table, two factsheets row by row — WinterArc Day 15 v2 §2",
    steps: 3,
    component: lazy(() => import("./FactSheet")),
    config: WA15V2_CH2_SHEET,
  },
  ride_wa15v2: {
    label: "Steady or rollercoaster: two paths, the year-2 exit, the climb back — WinterArc Day 15 v2 §3",
    steps: 3,
    component: lazy(() => import("./RideTwo")),
    config: WA15V2_CH3_RIDE,
  },
  pnl_wa17v2: {
    label: "The profit & loss: pour costs out of a glass of revenue, interest and tax, a one-off gain — WinterArc Day 17 v2 §1",
    steps: 3,
    component: lazy(() => import("./PnlPour")),
    config: WA17V2_CH1_PNL,
  },
  balance_wa17v2: {
    label: "The balance sheet: place items on a scale, owners' equity balances it, keep profit, borrow — WinterArc Day 17 v2 §2",
    steps: 3,
    component: lazy(() => import("./BalanceSheet")),
    config: WA17V2_CH2_BALANCE,
  },
  cash_wa17v2: {
    label: "Profit isn't cash: a cash tank with three pipes, a late payer, two companies' tanks — WinterArc Day 17 v2 §3",
    steps: 3,
    component: lazy(() => import("./CashTank")),
    config: WA17V2_CH3_CASH,
  },
  eps_wa18v2: {
    label: "Profit per share: a profit pie cut into share wedges, new shares thin them, Tapri's fat slice — WinterArc Day 18 v2 §1",
    steps: 3,
    component: lazy(() => import("./EpsPie")),
    config: WA18V2_CH1_EPS,
  },
  pe_wa18v2: {
    label: "How many years of profit: a P/E tape measure, Kulhad vs Tapri, profit doubles — WinterArc Day 18 v2 §2",
    steps: 3,
    component: lazy(() => import("./PeTape")),
    config: WA18V2_CH2_PE,
  },
  trap_wa18v2: {
    label: "Cheap can be a trap: three P/E story cards, market moods, be the buyer — WinterArc Day 18 v2 §3",
    steps: 3,
    component: lazy(() => import("./TrapCards")),
    config: WA18V2_CH3_TRAP,
  },
  clock_wa19v2: {
    label: "How long did it take: the doubling clock, the rule of 72, total vs per year — WinterArc Day 19 v2 §1",
    steps: 3,
    component: lazy(() => import("./DoublingClock")),
    config: WA19V2_CH1_CLOCK,
  },
  xirr_wa19v2: {
    label: "The SIP puzzle: twelve payments and their waits, XIRR after the guess, monthly vs all on day 1 — WinterArc Day 19 v2 §2",
    steps: 3,
    component: lazy(() => import("./SipCoins")),
    config: WA19V2_CH2_SIP,
  },
  score_wa19v2: {
    label: "A fair comparison: three scorecards, take away inflation, rank them yourself — WinterArc Day 19 v2 §3",
    steps: 3,
    component: lazy(() => import("./ReturnCards")),
    config: WA19V2_CH3_FAIR,
  },
  chat_wa20v2: {
    label: "Panic: a group chat as the price drops, sold vs held over a month, the loss-aversion scale — WinterArc Day 20 v2 §1",
    steps: 3,
    component: lazy(() => import("./GroupChat")),
    config: WA20V2_CH1_CHAT,
  },
  herd_wa20v2: {
    label: "FOMO and the herd: a meme stock's crowd, the crash, SEBI's 100 dots — WinterArc Day 20 v2 §2",
    steps: 3,
    component: lazy(() => import("./HerdRun")),
    config: WA20V2_CH2_HERD,
  },
  bias_wa20v2: {
    label: "Your own brain: four bias cards, your rules card, bad days against your rules — WinterArc Day 20 v2 §3",
    steps: 3,
    component: lazy(() => import("./BiasDeck")),
    config: WA20V2_CH3_BIAS,
  },
  ponzi_wa21v2: {
    label: "How a Ponzi runs: the tank's two pipes, six months of members, the tap slows — WinterArc Day 21 v2 §1",
    steps: 3,
    component: lazy(() => import("./PonziTank")),
    config: WA21V2_CH1_PONZI,
  },
  inbox_wa21v2: {
    label: "Spot the flags: stamp six messages, the four tells, an edited screenshot — WinterArc Day 21 v2 §2",
    steps: 3,
    component: lazy(() => import("./ScamInbox")),
    config: WA21V2_CH2_INBOX,
  },
  verify_wa21v2: {
    label: "Check before you pay: three gates for the mentor and the broker, report routes — WinterArc Day 21 v2 §3",
    steps: 3,
    component: lazy(() => import("./VerifyDesk")),
    config: WA21V2_CH3_VERIFY,
  },
  lens_wa22v2: {
    label: "Two ways to look: flip between the business and the chart, sort six questions, who leans on what — WinterArc Day 22 v2 §1",
    steps: 3,
    component: lazy(() => import("./TwoLenses")),
    config: WA22V2_CH1_LENS,
  },
  // Technical Analysis course. `big: true` turns on the course's large-chart
  // layout (bigger chart on desktop, hide-text arrow and sideways layout on
  // phones; see scrolly-bigchart.css).
  live1_ta1m1: {
    label: "Two ways to pick a chai stall: a year of Kulhad, what each way asks — TA Course 1 · Module 1 §1",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M1_CH1,
  },
  live2_ta1m1: {
    label: "What a price chart shows: price and time, January to August, volume, then drag and tap — TA Course 1 · Module 1 §2",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M1_CH2,
  },
  live3_ta1m1: {
    label: "What people use TA for: a practice plan with buy, exit and hoped-for lines, cut before the outcome — TA Course 1 · Module 1 §3",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M1_CH3,
  },
  live4_ta1m1: {
    label: "Where TA fails: the slide from the peak, a coin-flip chart, hindsight, the risk — TA Course 1 · Module 1 §4",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M1_CH4,
  },
  live1_ta1m2: {
    label: "One skill, many charts: any price history, same reading skill — TA Course 1 · Module 2 §1",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M2_CH1,
  },
  live2_ta1m2: {
    label: "The four ideas: news, how over why, trends, repeating habits — TA Course 1 · Module 2 §2",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M2_CH2,
  },
  live3_ta1m2: {
    label: "One day in four numbers: results day in 5-minute bars, open, close, low, high — TA Course 1 · Module 2 §3",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M2_CH3,
  },
  live4_ta1m2: {
    label: "Where the four ideas break: surprise news, rumours, trends ending, the coin-flip chart — TA Course 1 · Module 2 §4",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M2_CH4,
  },
  live1_ta1m3: {
    label: "The line chart: closes only, what it hides on 19 Nov — TA Course 1 · Module 3 §1",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M3_CH1,
  },
  live2_ta1m3: {
    label: "The bar chart: ticks for open and close, the range — TA Course 1 · Module 3 §2",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M3_CH2,
  },
  live3_ta1m3: {
    label: "The candle: body, shadows, green and red, a long wick — TA Course 1 · Module 3 §3",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M3_CH3,
  },
  live4_ta1m3: {
    label: "Long and short bodies, a short history, tap any candle — TA Course 1 · Module 3 §4",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M3_CH4,
  },
  live5_ta1m3: {
    label: "Build a candle, then the limits: colour isn't a forecast — TA Course 1 · Module 3 §5",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M3_CH5,
  },
  live1_ta1m4: {
    label: "Two phones, one share: the timeframe setting, folding a week, daily to monthly — TA Course 1 · Module 4 §1",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M4_CH1,
  },
  live2_ta1m4: {
    label: "How many candles: a year in a tray, a day on the clock, results day three ways, a wall of candles — TA Course 1 · Module 4 §2",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M4_CH2,
  },
  live3_ta1m4: {
    label: "Information or noise: mood swings, a radio dial, who uses what, a map — TA Course 1 · Module 4 §3",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M4_CH3,
  },
  live4_ta1m4: {
    label: "Where timeframes mislead: a good day in a long fall, shopping for a yes, a seesaw — TA Course 1 · Module 4 §4",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M4_CH4,
  },
  live1_ta1m5: {
    label: "Up, down or nowhere: walk a trend, lower peaks, a floor and a ceiling — TA Course 1 · Module 5 §1",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M5_CH1,
  },
  live2_ta1m5: {
    label: "Same candle, different story: a busy stall, three things to check, hilltop or valley, ten runs — TA Course 1 · Module 5 §2",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M5_CH2,
  },
  live3_ta1m5: {
    label: "The pattern deck: two piles, the one-candle family, dark clouds — TA Course 1 · Module 5 §3",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M5_CH3,
  },
  live4_ta1m5: {
    label: "Three rules: a colour gate, a wick to measure, the days before — TA Course 1 · Module 5 §4",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M5_CH4,
  },
  live5_ta1m5: {
    label: "Where trends fool people: fog, rubbed-out circles, coin tosses — TA Course 1 · Module 5 §5",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M5_CH5,
  },
  live1_ta1m6: {
    label: "A day with no wicks: a tug of war, its red twin, measuring wicks, the chart — TA Course 1 · Module 6 §1",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M6_CH1,
  },
  live2_ta1m6: {
    label: "Now or tomorrow: the 3:20 pm check, same day or next day, one that fails — TA Course 1 · Module 6 §2",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M6_CH2,
  },
  live3_ta1m6: {
    label: "Plan the exit first: a stop-loss, a risk jar, a borrowed book, a gap — TA Course 1 · Module 6 §3",
    steps: 4,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M6_CH3,
  },
  live4_ta1m6: {
    label: "Too small, too big: a size gauge and two candles to skip — TA Course 1 · Module 6 §4",
    steps: 2,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M6_CH4,
  },
  live5_ta1m6: {
    label: "Where it lets people down: stopped out, no distance, twelve notes — TA Course 1 · Module 6 §5",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M6_CH5,
  },
  live1_ta1m7: {
    label: "A fight with no winner: kites, the three parts, two colours — TA Course 1 · Module 7 §1",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M7_CH1,
  },
  live2_ta1m7: {
    label: "After a fall: a runner's stop, three small bodies, two endings — TA Course 1 · Module 7 §2",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M7_CH2,
  },
  live3_ta1m7: {
    label: "After a climb: two endings and a smaller position — TA Course 1 · Module 7 §3",
    steps: 2,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M7_CH3,
  },
  live4_ta1m7: {
    label: "The thinnest body: the same door, a body to slide, a doji — TA Course 1 · Module 7 §4",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M7_CH4,
  },
  live5_ta1m7: {
    label: "Where they mislead: a sleepy day, counting them all, a note card — TA Course 1 · Module 7 §5",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M7_CH5,
  },
  live1_ta1m8: {
    label: "The umbrella day: down and back, a wick to measure — TA Course 1 · Module 8 §1",
    steps: 2,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M8_CH1,
  },
  live2_ta1m8: {
    label: "The hammer: after a fall, a plan, one that fails and one that works — TA Course 1 · Module 8 §2",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M8_CH2,
  },
  live3_ta1m8: {
    label: "The hanging man: the same shape on a hilltop, a warning that failed — TA Course 1 · Module 8 §3",
    steps: 2,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M8_CH3,
  },
  live4_ta1m8: {
    label: "The shooting star: flipped over, on the chart, for two people — TA Course 1 · Module 8 §4",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M8_CH4,
  },
  live5_ta1m8: {
    label: "Where it fails: no trend, six questions, the whole family — TA Course 1 · Module 8 §5",
    steps: 3,
    big: true,
    component: lazy(() => import("./ta/TaStage")),
    config: TA1M8_CH5,
  },
  live0_wa22v3: {
    label: "What is technical analysis: every price is a deal, three questions a chart answers, why shapes might repeat, on the live chart — WinterArc Day 22 §1",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA22V3_CH0_INTRO,
  },
  live_wa22v3: {
    label: "Your first chart: a live Kulhad chart with arrows for price, time, the day's four prices and volume, then drag, zoom and tap it — WinterArc Day 22 §2",
    steps: 4,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA22V3_CH2_LIVE,
  },
  live3_wa22v3: {
    label: "What charts can and can't do: the chart traders plan from, a mystery coin-flip chart, a one-day fall — WinterArc Day 22 §3",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA22V3_CH3_LIVE,
  },
  candle_wa23v2: {
    label: "One candle: a day ticks into a live candle, colour it after the guess, set your own close — WinterArc Day 23 v2 §1",
    steps: 3,
    component: lazy(() => import("./CandleBuilder")),
    config: WA23V2_CH1_CANDLE,
  },
  live_wa23v3: {
    label: "A few weeks of candles: tap any candle, the long upper wick, long bodies and a thin body, on the live chart — WinterArc Day 23 §2",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA23V3_CH2_WEEK,
  },
  live3_wa23v3: {
    label: "Trends on the live chart: weekly climb, a sideways stretch between two prices, six weeks of fall then zoom out — WinterArc Day 23 §3",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA23V3_CH3_TREND,
  },
  live_wa24v3: {
    label: "Support and resistance on the live chart: find the turns, three touches each, a breakout on heavy volume — WinterArc Day 24 §1",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA24V3_CH1_LEVELS,
  },
  live2_wa24v3: {
    label: "The 20-day moving average on the live chart: what it is, price above and below it, how it lags — WinterArc Day 24 §2",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA24V3_CH2_AVERAGE,
  },
  live3_wa24v3: {
    label: "RSI and a practice trade plan (buy, stop-loss, target) on the live chart, then a guess at the August peak — WinterArc Day 24 §3",
    steps: 3,
    component: lazy(() => import("./LiveChartFigure")),
    config: WA24V3_CH3_PLAN,
  },
  keys_wa25v2: {
    label: "Three accounts: open three doors, match jobs to accounts, follow a share to the demat — WinterArc Day 25 v2 §1",
    steps: 3,
    component: lazy(() => import("./AccountKeys")),
    config: WA25V2_CH1_KEYS,
  },
  orders_wa25v2: {
    label: "Market or limit: a market order eats the queue, a limit order waits and expires, set your limit — WinterArc Day 25 v2 §2",
    steps: 3,
    component: lazy(() => import("./OrderQueue")),
    config: WA25V2_CH2_ORDERS,
  },
  settle_wa25v2: {
    label: "After you press Buy: T+1 money and shares, the contract note, costs by pace — WinterArc Day 25 v2 §3",
    steps: 3,
    component: lazy(() => import("./SettleClock")),
    config: WA25V2_CH3_SETTLE,
  },
  pie_wa26v2: {
    label: "One pile, many jars: pour jars into a donut, regroup by type, a bad year for a mix — WinterArc Day 26 v2 §1",
    steps: 3,
    component: lazy(() => import("./JarPie")),
    config: WA26V2_CH1_PIE,
  },
  drift_wa26v2: {
    label: "Drift and rebalance: a 60/40 plan drifts after a year, more risk, rebalance — WinterArc Day 26 v2 §2",
    steps: 3,
    component: lazy(() => import("./DriftPie")),
    config: WA26V2_CH2_DRIFT,
  },
  mix_wa26v2: {
    label: "Your sample mix: goal years, nerves, a stress test (no marks, not advice) — WinterArc Day 26 v2 §3",
    steps: 3,
    component: lazy(() => import("./MixBuilder")),
    config: WA26V2_CH3_MIX,
  },
  ctc_wa27v2: {
    label: "CTC isn't in-hand: unwrap a ₹6 lakh CTC, variable pay, two offers in a bad year — WinterArc Day 27 v2 §1",
    steps: 3,
    component: lazy(() => import("./CtcUnwrap")),
    config: WA27V2_CH1_CTC,
  },
  payslip_wa27v2: {
    label: "Read the payslip: tap each line, PF coins into the EPF vault, TDS at ₹0 — WinterArc Day 27 v2 §2",
    steps: 3,
    component: lazy(() => import("./PayslipCard")),
    config: WA27V2_CH2_SLIP,
  },
  autopilot_wa27v2: {
    label: "Salary-day autopilot: spend first vs save first, split a raise, start at 22 vs 32 — WinterArc Day 27 v2 §3",
    steps: 3,
    component: lazy(() => import("./SalaryDay")),
    config: WA27V2_CH3_AUTO,
  },
  stairs_wa28v2: {
    label: "Salary on the stairs: standard deduction, the rebate, a ₹15 lakh salary on four slabs — WinterArc Day 28 v2 §1",
    steps: 3,
    component: lazy(() => import("./TaxStairs")),
    config: WA28V2_CH1_STAIRS,
  },
  clock_wa28v2: {
    label: "Short or long: the 12-month dial, the same gain at 8 and 14 months, the ₹1.25 lakh bucket — WinterArc Day 28 v2 §2",
    steps: 3,
    component: lazy(() => import("./HoldingClock")),
    config: WA28V2_CH2_CLOCK,
  },
  jars_wa28v2: {
    label: "Different jars, different tax: five flip jars, split sales over two tax years, a pre-sale checklist — WinterArc Day 28 v2 §3",
    steps: 3,
    component: lazy(() => import("./TaxJars")),
    config: WA28V2_CH3_JARS,
  },
  plan_wa29v2: {
    label: "Arjun's page: the plan written line by line, the missing target, the jar's months — WinterArc Day 29 v2 §1",
    steps: 3,
    component: lazy(() => import("./PlanPage")),
    config: WA29V2_CH1_PAGE,
  },
  paths_wa29v2: {
    label: "Three starting points: 50/30/20 for each, a jar race that ties, first steps — WinterArc Day 29 v2 §2",
    steps: 3,
    component: lazy(() => import("./ThreePaths")),
    config: WA29V2_CH2_PATHS,
  },
  builder_wa29v2: {
    label: "Build your plan: money in, one goal, a sample mix, a PNG to keep — WinterArc Day 29 v2 §3",
    steps: 3,
    component: lazy(() => import("./PlanBuilder")),
    config: WA29V2_CH3_BUILDER,
  },
  cup_wa16v2: {
    label: "What one cup earns: split ₹20, one outlet's month, the company's thin margin — WinterArc Day 16 v2 §1",
    steps: 3,
    component: lazy(() => import("./CupSplit")),
    config: WA16V2_CH1_CUP,
  },
  moat_wa16v2: {
    label: "Is it a good business: the moat, revenue vs profit, promises kept — WinterArc Day 16 v2 §2",
    steps: 3,
    component: lazy(() => import("./MoatCastle")),
    config: WA16V2_CH2_MOAT,
  },
  debt_wa16v2: {
    label: "What does it owe: borrow ₹10 crore, a bad year, your checklist — WinterArc Day 16 v2 §3",
    steps: 3,
    component: lazy(() => import("./LoanChain")),
    config: WA16V2_CH3_DEBT,
  },
  fund_table_wa15: {
    label: "The wrong race: crown a fund, categories, benchmarks, five years — WinterArc Day 15 §1",
    steps: 4,
    component: lazy(() => import("./FundTable")),
    config: WA15_CH1_TABLE,
  },
  direct_regular_wa15: {
    label: "Same fund, two prices: twins, guess the gap, the commission — WinterArc Day 15 §2",
    steps: 3,
    component: lazy(() => import("./DirectRegular")),
    config: WA15_CH2_PLANS,
  },
  steady_ride_wa15: {
    label: "Steady or rollercoaster: two rides, the year-2 cut, stars, your checklist — WinterArc Day 15 §3",
    steps: 4,
    component: lazy(() => import("./SteadyRide")),
    config: WA15_CH3_RIDE,
  },
  // The public /try story, "Arjun's first ₹1 lakh" (pages/TryModule/story)
  basket_try: {
    label: "A drawn basket: ten things drop in, the guess slider, ten years empty it: /try story §1",
    steps: 3,
    component: lazy(() => import("./TryBasket")),
  },
  chat_try: {
    label: "The group chat, then the chart he opens to check it: /try story §2",
    steps: 2,
    component: lazy(() => import("./TryChat")),
    config: TRY_CHAT,
  },
  candle_try: {
    label: "The busy day played back as a candle, colour after the guess, set your own close: /try story §3",
    steps: 3,
    component: lazy(() => import("./CandleBuilder")),
    config: TRY_CANDLE,
  },
  orders_try: {
    label: "A practice order: 10 shares at the market, then a limit that waits: /try story §4",
    steps: 2,
    component: lazy(() => import("./OrderQueue")),
    config: TRY_ORDERS,
  },
  inbox_try: {
    label: "Stamp six messages, then the four tricks: /try story §5",
    steps: 2,
    component: lazy(() => import("./ScamInbox")),
    config: TRY_INBOX,
  },
};
