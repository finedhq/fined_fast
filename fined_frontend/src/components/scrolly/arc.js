// The WinterArc "Arc card" (Days 5–7 on): the completion card shows a small
// collectible card with the reader's own results from the day's games, read
// from this tab's page state. The completion card's `arc: {kind, label}`
// picks the day; chapter slugs here must match the day's cards (checked in
// winterarcDays567.test.js). Nothing here is scored or saved.
import { WA5_CH2_CLAIM, WA5_CH3_SHIELD } from "./figures/winterarcDay05Figures";
import { WA6_CH1_DECK, WA6_CH2_FUND, WA6_CH3_GOALS } from "./figures/winterarcDay06Figures";
import { WA7_CH1_CITY, WA7_CH3_DESK, WA7V2_CH1_CITY, WA7V2_CH3_DESK } from "./figures/winterarcDay07Figures";
import { claimRun, goalPlan, heroMonth, inr, monthLabel, monthsToBuild, shockYear } from "./figures/winterarcDays567Math";
import { WA8_CH1_DOORS } from "./figures/winterarcDay08Figures";
import { WA9_CH2_RISKS, WA9_CH3_BASKETS } from "./figures/winterarcDay09Figures";
import { WA9V2_CH1_REPLAY, WA9V2_CH3_NEWS } from "./figures/winterarcDay09v2Figures";
import { WA10_CH2_IPO } from "./figures/winterarcDay10Figures";
import { WA10V2_CH3_INDEX } from "./figures/winterarcDay10v2Figures";
import { WA11_CH2_VAULT } from "./figures/winterarcDay11Figures";
import { WA11V2_CH3_SHELF } from "./figures/winterarcDay11v2Figures";
import { WA12V2_CH2_STARS } from "./figures/winterarcDay12v2Figures";
import { WA12_CH2_MANAGERS } from "./figures/winterarcDay12Figures";
import { WA13_CH3_LENDERS } from "./figures/winterarcDay13Figures";
import { WA14_CH1_GOLD, WA14_CH2_LOCKS, WA14_CH3_BATTLE } from "./figures/winterarcDay14Figures";
import { WA15_CH1_TABLE, WA15_CH2_PLANS } from "./figures/winterarcDay15Figures";
import { WA16V2_CH2_MOAT, WA16V2_CH3_DEBT } from "./figures/winterarcDay16v2Figures";
import { WA17V2_CH2_BALANCE } from "./figures/winterarcDay17v2Figures";
import { WA18V2_CH3_TRAP } from "./figures/winterarcDay18v2Figures";
import { matches } from "./figures/winterarcDays1630Math";
import { WA28V2_CH3_JARS } from "./figures/winterarcDay28v2Figures";
import { planTax } from "./figures/winterarcDays1630Math";
import { basketSummary, indexLevel, inrBig, monthlyPot, pct, real, savingsValues } from "./figures/winterarcDays815Math";

export const ARC_CHAPTERS = {
  wa5: { pool: "wa-d05-ch1-pool", claim: "wa-d05-ch2-claim-machine", shield: "wa-d05-ch3-shield-loadout" },
  wa6: { deck: "wa-d06-ch1-shock-deck", fund: "wa-d06-ch2-size-yours", goals: "wa-d06-ch3-goal-forge" },
  wa7: { city: "wa-d07-ch1-money-city", desk: "wa-d07-ch3-complaint-router" },
  wa7v2: { city: "wa-d07-ch1-money-city", desk: "wa-d07-ch3-complaint-router" },
  wa8: { doors: "wa-d08-ch1-three-doors", time: "wa-d08-ch3-time-machine" },
  wa9: { risks: "wa-d09-ch2-name-risk", baskets: "wa-d09-ch3-baskets" },
  wa9v2: { replay: "wa-d09-ch1-replay", news: "wa-d09-ch3-newsroom" },
  wa10: { ipo: "wa-d10-ch2-ipo", index: "wa-d10-ch3-index" },
  wa10v2: { share: "wa-d10-ch1-share", ipo: "wa-d10-ch2-ipo-day", index: "wa-d10-ch3-market" },
  wa11: { fund: "wa-d11-ch1-run-fund", vault: "wa-d11-ch2-who-holds" },
  wa11v2: { pool: "wa-d11-ch1-pool", house: "wa-d11-ch2-who-holds", shelf: "wa-d11-ch3-menu" },
  wa12v2: { sip: "wa-d12-ch1-sip", stars: "wa-d12-ch2-stars", copy: "wa-d12-ch3-copy" },
  wa13v2: { lend: "wa-d13-ch1-lend", seesaw: "wa-d13-ch2-seesaw", three: "wa-d13-ch3-three" },
  wa14v2: { gold: "wa-d14-ch1-gold", locks: "wa-d14-ch2-locked", cards: "wa-d14-ch3-battle" },
  wa15v2: { race: "wa-d15-ch1-race", sheet: "wa-d15-ch2-sheet", ride: "wa-d15-ch3-ride" },
  wa16v2: { cup: "wa-d16-ch1-cup", moat: "wa-d16-ch2-moat", owe: "wa-d16-ch3-owe" },
  wa17v2: { pnl: "wa-d17-ch1-pnl", balance: "wa-d17-ch2-balance", cash: "wa-d17-ch3-cash" },
  wa18v2: { eps: "wa-d18-ch1-eps", pe: "wa-d18-ch2-pe", trap: "wa-d18-ch3-trap" },
  wa19v2: { clock: "wa-d19-ch1-clock", sip: "wa-d19-ch2-sip", fair: "wa-d19-ch3-fair" },
  wa20v2: { panic: "wa-d20-ch1-panic", herd: "wa-d20-ch2-herd", brain: "wa-d20-ch3-brain" },
  wa21v2: { ponzi: "wa-d21-ch1-ponzi", flags: "wa-d21-ch2-flags", check: "wa-d21-ch3-check" },
  wa22v3: { lens: "wa-d22-ch1-lens", chart: "wa-d22v3-ch2-live", coin: "wa-d22v3-ch3-live" },
  wa23v2: { candle: "wa-d23-ch1-candle", week: "wa-d23-ch2-week", trend: "wa-d23-ch3-trend" },
  wa24v3: { levels: "wa-d24v3-ch1-levels", avg: "wa-d24v3-ch2-average", plan: "wa-d24v3-ch3-plan" },
  wa25v2: { keys: "wa-d25-ch1-keys", orders: "wa-d25-ch2-orders", settle: "wa-d25-ch3-settle" },
  wa26v2: { pile: "wa-d26-ch1-pile", drift: "wa-d26-ch2-drift", mix: "wa-d26-ch3-mix" },
  wa27v2: { ctc: "wa-d27-ch1-ctc", slip: "wa-d27-ch2-payslip", auto: "wa-d27-ch3-autopilot" },
  wa28v2: { stairs: "wa-d28-ch1-stairs", clock: "wa-d28-ch2-clock", jars: "wa-d28-ch3-jars" },
  wa29v2: { plan: "wa-d29-ch1-plan", paths: "wa-d29-ch2-paths", builder: "wa-d29-ch3-builder" },
  wa12: { sip: "wa-d12-ch1-sip", mgr: "wa-d12-ch2-pick-star" },
  wa13: { seesaw: "wa-d13-ch2-seesaw", lenders: "wa-d13-ch3-rate-rise" },
  wa14: { gold: "wa-d14-ch1-gold", locks: "wa-d14-ch2-locked", battle: "wa-d14-ch3-card-battle" },
  wa15: { table: "wa-d15-ch1-wrong-race", plans: "wa-d15-ch2-direct-regular", ride: "wa-d15-ch3-consistency" },
};

// a tap-guess answer from a chapter's saved state, by step id
const guessed = (steps, slug, stepId) => steps[slug]?.guesses?.[stepId];
const HORIZON = { 1: "Within 1 year", 5: "1 to 5 years", 10: "More than 5 years" };

const STATS = {
  wa5(steps) {
    const ch = ARC_CHAPTERS.wa5;
    const pool = steps[ch.pool]?.pool || {};
    const claim = steps[ch.claim]?.claim || {};
    const shield = steps[ch.shield]?.shield || {};
    const paid = claimRun(WA5_CH2_CLAIM.lines, WA5_CH2_CLAIM.policy).insurer;
    const sorted = shield.done ? WA5_CH3_SHIELD.cards.filter((c) => c.zones.includes(shield.placed?.[c.id])).length : null;
    return [
      { label: "Pool", value: pool.choice === "join" ? "Joined" : pool.choice === "solo" ? "Went solo" : "Not played" },
      { label: "Claim guess", value: claim.locked ? (claim.guess === paid ? "Spot on" : `Off by ${inr(Math.abs(paid - claim.guess))}`) : "No guess" },
      { label: "Risks sorted", value: sorted == null ? "Not sorted" : `${sorted} of ${WA5_CH3_SHIELD.cards.length}` },
    ];
  },
  wa6(steps, hero) {
    const ch = ARC_CHAPTERS.wa6;
    const deck = steps[ch.deck]?.deck || {};
    const fund = steps[ch.fund]?.fund || {};
    const goals = steps[ch.goals]?.goals || {};
    const tried = deck.tried || (deck.start != null ? [deck.start] : []);
    const best = tried.map((s) => ({ s, i: shockYear({ start: s, save: WA6_CH1_DECK.save, rate: WA6_CH1_DECK.rate, shocks: WA6_CH1_DECK.shocks }).interest })).sort((a, b) => a.i - b.i)[0];
    const { income, must, surplus } = heroMonth({ answers: hero }, WA6_CH2_FUND);
    const months = fund.months ?? 3;
    const saving = Math.min(surplus, fund.saving ?? WA6_CH2_FUND.defaultSave);
    const target = must * months;
    const picked = goals.picked?.length ? goals.picked : WA6_CH3_GOALS.defaults;
    const rows = picked
      .filter((id) => !(goals.removed || []).includes(id))
      .map((id) => ({ ...WA6_CH3_GOALS.presets.find((p) => p.id === id), ...(goals.edits?.[id] || {}) }));
    const plan = goalPlan(rows, Math.max(0, income - must - saving));
    return [
      { label: "Starting buffer", value: best ? `${inr(best.s)} · ${inr(best.i)} interest` : "Not played" },
      { label: "Jar target", value: `${inr(target)} by ${monthLabel(monthsToBuild(target, Math.max(500, saving)))}` },
      { label: "Plan", value: plan.fits ? "Fits" : "Doesn't fit yet" },
    ];
  },
  wa7(steps) {
    const ch = ARC_CHAPTERS.wa7;
    const city = steps[ch.city]?.city || {};
    const desk = steps[ch.desk]?.desk || {};
    const placed = city.done ? WA7_CH1_CITY.players.filter((p) => city.placed?.[p.id] === p.tower).length : null;
    const first = WA7_CH3_DESK.tickets.filter((t) => desk[t.id]?.first).length;
    return [
      { label: "Players placed", value: placed == null ? "Not sorted" : `${placed} of ${WA7_CH1_CITY.players.length}` },
      { label: "AMFI", value: city.amfi ? (city.amfi === "none" ? "Spotted" : "Fooled") : "Not tried" },
      { label: "Tickets right first time", value: `${first} of ${WA7_CH3_DESK.tickets.length}` },
    ];
  },
  wa7v2(steps) {
    const ch = ARC_CHAPTERS.wa7v2;
    const city = steps[ch.city]?.city || {};
    const desk = steps[ch.desk]?.desk || {};
    const placed = city.done ? WA7V2_CH1_CITY.players.filter((p) => city.placed?.[p.id] === p.tower).length : null;
    const first = WA7V2_CH3_DESK.tickets.filter((t) => desk[t.id]?.first).length;
    return [
      { label: "Places sorted", value: placed == null ? "Not sorted" : `${placed} of ${WA7V2_CH1_CITY.players.length}` },
      { label: "NPCI", value: city.amfi ? (city.amfi === "none" ? "Spotted" : "Fooled") : "Not tried" },
      { label: "Tickets right first time", value: `${first} of ${WA7V2_CH3_DESK.tickets.length}` },
    ];
  },
  wa8(steps) {
    const ch = ARC_CHAPTERS.wa8;
    const d = steps[ch.doors]?.doors || {};
    const c = WA8_CH1_DOORS;
    const years = c.path.length;
    const today = real(savingsValues(c.start, c.saveRate, years)[years - 1], c.inflation, years);
    const who = guessed(steps, ch.time, "s3-1");
    return [
      { label: "Door 1 guess", value: d.locked ? `Off by ${inr(Math.abs(today - d.guess))}` : "No guess" },
      { label: "In the crash you", value: d.choice === "hold" ? "Held" : d.choice === "sell" ? "Sold" : "Didn't choose" },
      { label: "Who has more at 60", value: who ? (who === "arjun" ? "Right first time" : "Fooled by the amount") : "No guess" },
    ];
  },
  wa9(steps, hero) {
    const ch = ARC_CHAPTERS.wa9;
    const r = steps[ch.risks]?.risks || {};
    const b = steps[ch.baskets]?.baskets || {};
    const sum = basketSummary(b.picked || [], WA9_CH3_BASKETS.companies);
    const matched = WA9_CH2_RISKS.cards.filter((k) => r.placed?.[k.id] === k.zone).length;
    return [
      { label: "Horizon", value: HORIZON[hero.amount] || "Skipped" },
      { label: "Basket", value: sum.n ? `${sum.n} companies, ${sum.m} industries, ${pct(sum.r)}` : "Not built" },
      { label: "Risks matched", value: r.done ? `${matched} of 6` : "Not matched" },
    ];
  },
  wa9v2(steps) {
    const ch = ARC_CHAPTERS.wa9v2;
    const rp = steps[ch.replay] || {};
    const n = steps[ch.news]?.news || {};
    const sum = basketSummary(n.picked || [], WA9V2_CH3_NEWS.companies);
    const yr = rp.replay?.year;
    const r = yr ? WA9V2_CH1_REPLAY.shares[yr - 1] : null;
    return [
      { label: "Fee year", value: yr ? `Year ${yr}: ${inr(WA9V2_CH1_REPLAY.feeJar * (1 + r / 100))} in shares` : "Not picked" },
      { label: "Basket", value: sum.n ? `${sum.n} companies, ${inr(WA9V2_CH3_NEWS.amount * (1 + sum.r / 100))}` : "Not built" },
    ];
  },
  wa10(steps) {
    const ch = ARC_CHAPTERS.wa10;
    const ipo = steps[ch.ipo]?.ipo || {};
    const g = guessed(steps, ch.index, "s3-2");
    return [
      { label: "Your stake after raising money", value: "83.3%" },
      { label: "IPO", value: ipo.applied ? `Applied for ${ipo.lots || 1} lot${(ipo.lots || 1) > 1 ? "s" : ""}, 1 ticket of ${WA10_CH2_IPO.balls}` : "Didn't apply" },
      { label: "Index guess", value: g ? (g === "down" ? "Right" : "Wrong") : "No guess" },
    ];
  },
  wa10v2(steps) {
    const ch = ARC_CHAPTERS.wa10v2;
    const g = guessed(steps, ch.share, "s1-3");
    const ipo = steps[ch.ipo]?.ipo || {};
    const moves = steps[ch.index]?.score?.moves || {};
    const caps = Object.fromEntries(WA10V2_CH3_INDEX.companies.map((k) => [k.id, k.cap]));
    const lvl = indexLevel(caps, moves, WA10V2_CH3_INDEX.divisor).level;
    return [
      { label: "₹50 vs ₹400", value: g ? (g === "kulhad" ? "Right" : "Fooled by the price") : "No guess" },
      { label: "IPO draw", value: ipo.drawn ? "Ran it: 1 lot, 1 in 15" : "Not run" },
      { label: "Your index", value: Object.keys(moves).length ? (Math.abs(lvl - WA10V2_CH3_INDEX.target) < 1e-6 ? "Hit 1,050" : `${Math.round(lvl * 10) / 10}`) : "Not moved" },
    ];
  },
  wa11(steps) {
    const ch = ARC_CHAPTERS.wa11;
    const g = guessed(steps, ch.fund, "s1-4");
    const v = steps[ch.vault]?.vault || {};
    const roles = WA11_CH2_VAULT.cards.filter((k) => v.placed?.[k.id] === k.zone).length;
    return [
      { label: "NAV myth", value: g ? (g === "same" ? "Busted" : "Fooled") : "No guess" },
      { label: "Cost picked", value: `${(v.cost ?? 1).toFixed(1)}%` },
      { label: "Roles placed", value: v.done ? `${roles} of 5` : "Not sorted" },
    ];
  },
  wa11v2(steps) {
    const ch = ARC_CHAPTERS.wa11v2;
    const g = guessed(steps, ch.pool, "s1-4");
    const house = steps[ch.house]?.house || {};
    const open = steps[ch.shelf]?.shelf?.open || [];
    return [
      { label: "NAV myth", value: g ? (g === "same" ? "Busted" : "Fooled") : "No guess" },
      { label: "Cost picked", value: house.cost !== undefined ? `${house.cost}% a year` : "Not picked" },
      { label: "Jars opened", value: `${open.length} of ${WA11V2_CH3_SHELF.types.length}` },
    ];
  },
  wa12v2(steps) {
    const ch = ARC_CHAPTERS.wa12v2;
    const g = guessed(steps, ch.sip, "s1-2");
    const pick = WA12V2_CH2_STARS.funds.find((f) => f.id === steps[ch.stars]?.stars?.pick);
    const swap = guessed(steps, ch.copy, "s3-2");
    return [
      { label: "Month 3 call", value: g ? (g === "keep" ? "Kept going" : "Would've paused") : "No guess" },
      { label: "Your star", value: pick ? `${pick.name}*: ${pick.next > WA12V2_CH2_STARS.indexNext ? "beat" : "trailed"} the index` : "Not picked" },
      { label: "Index change", value: swap ? (swap === "swap" ? "Right" : "Wrong") : "No guess" },
    ];
  },
  wa12(steps) {
    const ch = ARC_CHAPTERS.wa12;
    const sip = steps[ch.sip]?.sip || {};
    const mgr = steps[ch.mgr]?.mgr || {};
    const pick = WA12_CH2_MANAGERS.managers.find((m) => m.id === mgr.pick);
    const g = guessed(steps, ch.sip, "s1-3");
    return [
      { label: "In the dip you", value: sip.choice === "keep" ? "Kept the SIP" : sip.choice === "pause" ? "Paused the SIP" : "Didn't choose" },
      { label: "Star pick next year", value: pick ? `${pct(pick.next, 0)} vs index +${WA12_CH2_MANAGERS.indexNext}%` : "No pick" },
      { label: "Lump-sum guess", value: g ? (g === "sip" ? "Right" : "Wrong") : "No guess" },
    ];
  },
  wa13v2(steps) {
    const ch = ARC_CHAPTERS.wa13v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    return [
      { label: "Why 11%?", value: call(ch.lend, "s1-3", "risk") },
      { label: "Rates up, price…", value: call(ch.seesaw, "s2-1", "less") },
      { label: "Rate day", value: call(ch.three, "s3-1", "both") },
    ];
  },
  wa13(steps) {
    const ch = ARC_CHAPTERS.wa13;
    const ss = steps[ch.seesaw]?.seesaw || {};
    const l = steps[ch.lenders]?.lenders || {};
    const all = WA13_CH3_LENDERS.tiles.every((t) => l.answers?.[t.id]);
    const right = WA13_CH3_LENDERS.tiles.filter((t) => l.answers?.[t.id] === t.answer).length;
    return [
      { label: "Your selling price", value: ss.offered ? `${inr(ss.ask)} (fair ≈ ₹9,601)` : "Didn't offer" },
      { label: "Rate-rise guesses", value: all ? `${right} of 3` : "Not tried" },
    ];
  },
  wa14v2(steps) {
    const ch = ARC_CHAPTERS.wa14v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    return [
      { label: "Most gold kept", value: call(ch.gold, "s1-1", "etf") },
      { label: "Locks opened", value: steps[ch.locks]?.locks?.age ? `To age ${steps[ch.locks].locks.age}` : "Not tried" },
      { label: "Next-week cash", value: call(ch.cards, "s3-3", "jar") },
    ];
  },
  wa14(steps) {
    const ch = ARC_CHAPTERS.wa14;
    const gold = steps[ch.gold]?.gold || {};
    const locks = steps[ch.locks]?.locks || {};
    const bt = steps[ch.battle]?.battle || {};
    const route = WA14_CH1_GOLD.routes.find((r) => r.id === gold.pick);
    const timeline = WA14_CH2_LOCKS.cards.filter((k) => locks.placed?.[k.id] === k.zone).length;
    const battle = WA14_CH3_BATTLE.challenges.filter((x) => bt.first?.[x.id] === x.win).length + (bt.final ? 1 : 0);
    return [
      { label: "Gold route picked", value: route ? `${route.label} (held ${inr(route.held)})` : "No pick" },
      { label: "Timeline", value: locks.done ? `${timeline} of 5` : "Not placed" },
      { label: "Card battle", value: `${battle} of 6` },
    ];
  },
  wa15v2(steps) {
    const ch = ARC_CHAPTERS.wa15v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    return [
      { label: "Fund B's +30%", value: call(ch.race, "s1-1", "cant") },
      { label: "Yearly cost line", value: call(ch.sheet, "s2-1", "cost") },
      { label: "Does the path matter?", value: call(ch.ride, "s3-1", "yes") },
    ];
  },
  wa17v2(steps) {
    const ch = ARC_CHAPTERS.wa17v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const placed = steps[ch.balance]?.balance?.placed || {};
    const done = WA17V2_CH2_BALANCE.items.every((i) => placed[i.id] === i.side);
    return [
      { label: "Net profit guess", value: call(ch.pnl, "s1-2", "n3") },
      { label: "Balance sheet", value: done ? "Balanced" : "Not built" },
      { label: "Trouble spotted", value: call(ch.cash, "s3-3", "b") },
    ];
  },
  wa18v2(steps) {
    const ch = ARC_CHAPTERS.wa18v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const price = steps[ch.trap]?.trap?.price;
    return [
      { label: "Tapri's EPS", value: call(ch.eps, "s1-3", "e25") },
      { label: "Cheaper per rupee", value: call(ch.pe, "s2-2", "tapri") },
      { label: "Your price", value: price ? `₹${price} (P/E ${(price / WA18V2_CH3_TRAP.eps).toFixed(1).replace(/\.0$/, "")})` : "Not set" },
    ];
  },
  wa19v2(steps) {
    const ch = ARC_CHAPTERS.wa19v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const fair = steps[ch.fair]?.fair || {};
    return [
      { label: "12-year double vs FD", value: call(ch.clock, "s1-1", "no") },
      { label: "SIP yearly rate", value: call(ch.sip, "s2-2", "fourteen") },
      { label: "Your ranking", value: fair.checked ? (fair.order?.join() === "sip,share,fd" ? "Spot on" : "Off") : "Not ranked" },
    ];
  },
  wa20v2(steps) {
    const ch = ARC_CHAPTERS.wa20v2;
    const g = guessed(steps, ch.panic, "s1-1");
    const herd = steps[ch.herd]?.herd || {};
    const picks = steps[ch.brain]?.bias?.picks || [];
    return [
      { label: "First move", value: g ? (g === "check" ? "Checked first" : "Acted first") : "No guess" },
      { label: "The rocket", value: herd.choice ? (herd.choice === "join" ? "Joined the crowd" : "Stayed out") : "Not chosen" },
      { label: "Rules card", value: picks.length ? `${picks.length} rules written` : "Not written" },
    ];
  },
  wa21v2(steps) {
    const ch = ARC_CHAPTERS.wa21v2;
    const g = guessed(steps, ch.ponzi, "s1-1");
    const stamps = Object.values(steps[ch.flags]?.inbox?.stamps || {});
    const v = steps[ch.check]?.verify || {};
    return [
      { label: "Where the 4% came from", value: g ? (g === "new" ? "Spotted it" : "Missed it") : "No guess" },
      { label: "Inbox stamps", value: stamps.length ? `${stamps.filter((x) => x.right).length} of ${stamps.length} right` : "Not stamped" },
      { label: "Gates run", value: v.ran && v.broker ? "Both" : v.ran || v.broker ? "One" : "None" },
    ];
  },
  // Day 22 with the live chart: chapter 2 has no guess, its questions are on the chart
  wa22v3(steps) {
    const ch = ARC_CHAPTERS.wa22v3;
    const placed = Object.keys(steps[ch.lens]?.lens?.placed || {}).length;
    const coin = guessed(steps, ch.coin, "s3-2");
    return [
      { label: "Questions sorted", value: `${placed} of 6` },
      { label: "Chart read", value: "1 year, daily to monthly" },
      { label: "Mystery chart", value: coin ? (coin === "coin" ? "Spotted the coin" : "Fooled by the coin") : "No guess" },
    ];
  },
  wa23v2(steps) {
    const ch = ARC_CHAPTERS.wa23v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    return [
      { label: "Candle colour", value: call(ch.candle, "s1-2", "green") },
      { label: "Long wick", value: call(ch.week, "s2-2", "pushback") },
      { label: "Zoom-out guess", value: call(ch.trend, "s3-3", "cant") },
    ];
  },
  wa24v3(steps) {
    const ch = ARC_CHAPTERS.wa24v3;
    const brk = guessed(steps, ch.levels, "s1-3");
    const rsi = guessed(steps, ch.plan, "s3-3");
    return [
      { label: "The 15 July break", value: brk ? (brk === "up" ? "Called it" : "Missed it") : "No guess" },
      { label: "Tools read", value: "Levels, volume, average, RSI" },
      { label: "RSI near 90", value: rsi ? (rsi === "either" ? "Didn't over-trust it" : "Took it as a sure thing") : "No guess" },
    ];
  },
  wa25v2(steps) {
    const ch = ARC_CHAPTERS.wa25v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const mine = steps[ch.orders]?.orders?.mine;
    return [
      { label: "Where shares live", value: call(ch.keys, "s1-3", "demat") },
      { label: "Limit at ₹59.80", value: call(ch.orders, "s2-2", "waits") },
      { label: "Your limit", value: mine != null ? `₹${mine.toFixed(2)}` : "Not set" },
    ];
  },
  wa26v2(steps) {
    const ch = ARC_CHAPTERS.wa26v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const mix = steps[ch.mix]?.mix || {};
    return [
      { label: "Equity share guess", value: call(ch.pile, "s1-2", "50") },
      { label: "After the drift", value: call(ch.drift, "s2-2", "more") },
      { label: "Your sample mix", value: mix.equity != null ? `${mix.equity}% equity` : mix.years ? `${mix.years === 15 ? "15+" : mix.years}-year goal` : "Not built" },
    ];
  },
  wa27v2(steps) {
    const ch = ARC_CHAPTERS.wa27v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const auto = steps[ch.auto]?.auto || {};
    return [
      { label: "Biggest cut from CTC", value: call(ch.ctc, "s1-1", "var") },
      { label: "TDS", value: call(ch.slip, "s2-3", "advance") },
      { label: "Raise to SIP", value: auto.share != null ? `${auto.share}%` : "Not chosen" },
    ];
  },
  wa28v2(steps) {
    const ch = ARC_CHAPTERS.wa28v2;
    const call = (slug, id, right) => {
      const g = guessed(steps, slug, id);
      return g ? (g === right ? "Right" : "Wrong") : "No guess";
    };
    const when = steps[ch.jars]?.jars?.when;
    return [
      { label: "₹15 lakh tax guess", value: call(ch.stairs, "s1-3", "98") },
      { label: "Sold at 8 months", value: call(ch.clock, "s2-2", "2000") },
      { label: "Mum's sale plan", value: when ? `${inr(planTax(WA28V2_CH3_JARS.sales, when).tax)} tax` : "Not tried" },
    ];
  },
  wa29v2(steps) {
    const ch = ARC_CHAPTERS.wa29v2;
    const g = guessed(steps, ch.plan, "s1-2");
    const START = { pocket: "Pocket money", intern: "Internship", salary: "First salary" };
    const plan = steps[ch.builder]?.plan;
    return [
      { label: "Spotted the gap", value: g ? (g === "target" ? "Right" : "Wrong") : "No guess" },
      { label: "Starting point", value: START[steps[ch.paths]?.paths?.path] || "Not picked" },
      { label: "My plan", value: plan ? "Built" : "Not built yet" },
    ];
  },
  wa16v2(steps) {
    const ch = ARC_CHAPTERS.wa16v2;
    const g = guessed(steps, ch.cup, "s1-1");
    const flipped = steps[ch.moat]?.moat?.flipped || [];
    const debt = steps[ch.owe]?.debt || {};
    const keep = WA16V2_CH3_DEBT.checks.filter((x) => x.keep).map((x) => x.id);
    return [
      { label: "Profit per cup", value: g ? (g === "p2" ? "Spot on" : "Too high") : "No guess" },
      { label: "Moat tests", value: `${flipped.length} of ${WA16V2_CH2_MOAT.challengers.length}` },
      { label: "Checklist", value: debt.compared ? `${matches(debt.picks || [], keep)} of 4 match` : "Not built" },
    ];
  },
  wa15(steps) {
    const ch = ARC_CHAPTERS.wa15;
    const t = steps[ch.table]?.table || {};
    const p = steps[ch.plans]?.plans || {};
    const r = steps[ch.ride]?.ride || {};
    const c = WA15_CH2_PLANS;
    const pot = (cost) => monthlyPot({ monthly: c.monthly, rate: c.gross - cost, payMonths: c.months, totalMonths: c.months });
    const gap = pot(c.direct) - pot(c.regular);
    return [
      { label: "First crown", value: t.crown ? WA15_CH1_TABLE.funds.find((f) => f.id === t.crown).label : "No crown" },
      { label: "Gap guess", value: p.locked ? `Off by ${inrBig(Math.abs(gap - p.guess))}` : "No guess" },
      { label: "Checklist", value: (r.order || []).length === 6 ? "Built" : "Not built" },
    ];
  },
};

/** {label, stats: [{label, value}]} for a completion card with `arc`, else null. */
export function arcCard(card, page) {
  const arc = card?.card_data?.arc;
  const fn = arc && STATS[arc.kind];
  return fn ? { label: arc.label, stats: fn(page.steps || {}, page.hero || {}) } : null;
}
