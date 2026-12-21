// Drawn scenes for TA Course 1 · Module 1. Every price is made-up*.
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiCoinFill, PiPlayFill, PiUsersThreeFill, PiArrowsClockwiseBold, PiCoffeeFill, PiFactoryFill, PiChartLineUpBold, PiTargetBold, PiShieldWarningBold, PiFlagBold, PiHourglassBold, PiHandshakeFill, PiMapPinFill } from "react-icons/pi";
import { DAILY } from "../../../livechart/chartData";
import { barsFor } from "../../../livechart/series";
import { NONE, SPRING, useTicker } from "../waMotion";
import { Act, BLUE, Hidden, MUTED, Pop, RED, Spark } from "./taKit";

const CLOSES = DAILY.map((b) => b.close);
const COIN = barsFor({ series: "coin" }).map((b) => b.close);

/** Ch1: eight stalls standing in for forty, a bus clock, Arjun. */
export function Lane({ s, done, save }) {
  const reduce = useReducedMotion();
  const tasted = s.phase === "taste" && done.go;
  const crowd = s.phase === "crowd" && done.go;
  const tick = useTicker(30, 1000, s.phase === "start" ? 1 : 0, false);
  const left = s.phase === "start" ? `19:${String(59 - Math.min(tick, 59)).padStart(2, "0")}` : tasted ? "00:00" : s.phase === "crowd" ? "18:30" : "20:00";
  const queue = [1, 2, 0, 1, 2, 9, 1, 0];
  return (
    <div className="ta-lane">
      <div className="ta-clock" aria-label={`Bus leaves in ${left} minutes`}><PiHourglassBold aria-hidden="true" /> Bus in {left}</div>
      <div className="ta-stalls">
        {Array.from({ length: 8 }, (_, k) => {
          const scored = tasted && k < 4;
          const unknown = tasted && k >= 4;
          const hot = crowd && k === 5;
          return (
            <div key={k} className={`ta-stall${hot ? " is-hot" : ""}`}>
              <PiCoffeeFill aria-hidden="true" />
              <small>Stall {k + 1}</small>
              {scored && <Pop delay={k * 0.35} className="ta-score">{["7/10*", "5/10*", "8/10*", "6/10*"][k]}</Pop>}
              {unknown && <Pop delay={1.5} className="ta-score is-q">?</Pop>}
              {crowd && (
                <div className="ta-queue" aria-hidden="true">
                  {Array.from({ length: queue[k] }, (_, j) => (
                    <motion.i key={j} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.1 * j + 0.05 * k }} />
                  ))}
                </div>
              )}
              {hot && <Pop delay={1.4} className="ta-tag is-warn">next to the bus stop</Pop>}
            </div>
          );
        })}
      </div>
      <p className="ta-caption">8 stalls drawn, 40 on the street</p>
      {s.phase === "taste" && !done.go && <Act icon={PiCoffeeFill} onClick={() => save({ go: true })}>Taste them</Act>}
      {tasted && <Pop delay={1.8} className="ta-tag">Time's up after 4 stalls. The best one could be further down.</Pop>}
      {s.phase === "crowd" && !done.go && <Act icon={PiUsersThreeFill} onClick={() => save({ go: true })}>Watch the crowd</Act>}
      {crowd && <Pop delay={2} className="ta-tag">Quick, and covers every stall. But is the queue for the chai or the bus?</Pop>}
    </div>
  );
}

/** Ch1 step 4: one card, two sides: the business and the price line. */
export function FlipCard({ done, save }) {
  const reduce = useReducedMotion();
  const back = !!done.flipped;
  return (
    <div className="ta-flip-wrap">
      <motion.button type="button" className="ta-flip" aria-pressed={back} onClick={() => save({ flipped: !back })}
        animate={{ rotateY: back ? 180 : 0 }} transition={reduce ? NONE : SPRING}>
        <div className="ta-flip-face">
          <PiFactoryFill aria-hidden="true" className="ta-flip-icon" />
          <strong>Kulhad Co.*: the business</strong>
          <div className="ta-chips"><span>Sales</span><span>Profit</span><span>Debt</span><span>Demand for clay cups</span></div>
          <em>Fundamental analysis: is it a good business?</em>
        </div>
        <div className="ta-flip-face is-back">
          <PiChartLineUpBold aria-hidden="true" className="ta-flip-icon" />
          <strong>Kulhad Co.*: the price</strong>
          <Spark values={CLOSES} w={260} h={90} label="A year of Kulhad's made-up price" />
          <em>Technical analysis: what have buyers and sellers done?</em>
        </div>
      </motion.button>
      <Act ghost icon={PiArrowsClockwiseBold} onClick={() => save({ flipped: !back })}>{back ? "Flip back" : "Tap to flip"}</Act>
    </div>
  );
}

/** Ch2 step 1: a handshake sets a price; the year's prices drop in as a line. */
export function Handshake({ done, save }) {
  const n = useTicker(CLOSES.length, 10, done.played ? 1 : 0, false);
  const upto = done.played ? Math.max(1, n) : 1;
  return (
    <div className="ta-hand">
      <div className="ta-hand-row">
        <span className="ta-person">Buyer</span>
        <PiHandshakeFill aria-hidden="true" />
        <span className="ta-person">Seller</span>
      </div>
      <Pop className="ta-pricetag">Agreed: ₹48.5* (1 Jan)</Pop>
      <div className="ta-axes">
        <span className="ta-axis-y">Price ↑</span>
        <Spark values={CLOSES} w={320} h={130} upto={upto} dot label="Kulhad's made-up closing prices, drawn day by day" />
        <span className="ta-axis-x">Time →</span>
      </div>
      {!done.played ? <Act icon={PiPlayFill} onClick={() => save({ played: true })}>Play the year</Act> : <p className="ta-caption">One dot a day: the day's final price*</p>}
    </div>
  );
}

const SLOTS = [
  ["Buy at", PiTargetBold],
  ["Out if wrong", PiShieldWarningBold],
  ["Hoping for", PiFlagBold],
  ["Hold for", PiHourglassBold],
];
/** Ch3 step 1: a blank plan ticket with four slots. */
export function Ticket() {
  return (
    <div className="ta-ticket" role="img" aria-label="A trade plan ticket with four blank slots: buy at, out if wrong, hoping for, hold for">
      <strong>Arjun's trade plan</strong>
      {SLOTS.map(([t, Icon], k) => (
        <Pop key={t} delay={0.3 + k * 0.4} className="ta-slot"><Icon aria-hidden="true" /><span>{t}</span><i>________</i></Pop>
      ))}
    </div>
  );
}

/** Ch3 step 2: a time ruler, minutes to years. */
export function Ruler() {
  const ticks = ["Minutes", "Days", "Weeks", "Months", "Years", "15 years"];
  return (
    <div className="ta-ruler" role="img" aria-label="Time ruler: technical analysis trades cover minutes to weeks; studying the business suits years">
      <div className="ta-ruler-ticks">{ticks.map((t) => <span key={t}>{t}</span>)}</div>
      <Pop delay={0.3} className="ta-band is-ta">TA trades: minutes to weeks</Pop>
      <Pop delay={0.8} className="ta-band is-fa">Money left for years: study the business first</Pop>
      <Pop delay={1.4} className="ta-pin"><PiMapPinFill aria-hidden="true" /> Leaving it for 15 years</Pop>
    </div>
  );
}

/** Ch3 step 4: from ₹66*, the plan exits; hope holds on. */
export function Paths({ done, save }) {
  const reduce = useReducedMotion();
  const plan = [70, 68.5, 67, 66];
  const hope = [70, 68.5, 67, 66, 65, 63.5, 62.6, 61];
  const lo = 60;
  const hi = 71;
  const y = (p) => 10 + ((hi - p) / (hi - lo)) * 150;
  const x = (i) => 20 + i * 40;
  const line = (arr) => arr.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p)}`).join(" ");
  return (
    <div className="ta-paths">
      <svg viewBox="0 0 340 170" role="img" aria-label="Two paths from 66 rupees: the plan exits with a 4 rupee loss, hope keeps sliding">
        <line x1="0" x2="340" y1={y(66)} y2={y(66)} stroke={RED} strokeDasharray="5 5" />
        <text x="336" y={y(66) - 6} textAnchor="end" className="ta-svg-label" fill={RED}>Out if wrong ₹66*</text>
        <path d={line(plan)} fill="none" stroke={BLUE} strokeWidth="3" />
        {done.played && <motion.path d={line(hope)} fill="none" stroke={RED} strokeWidth="3" strokeDasharray="2 0" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.6 }} />}
        {done.played && <circle cx={x(3)} cy={y(66)} r="6" fill={BLUE} />}
      </svg>
      {!done.played ? (
        <Act icon={PiPlayFill} onClick={() => save({ played: true })}>Play both</Act>
      ) : (
        <div className="ta-two">
          <Pop className="ta-chip is-blue">Plan: gets out at ₹66*. Loss ₹4* a share.</Pop>
          <Pop delay={1.4} className="ta-chip is-red">Hope: holds on. ₹61* here, a ₹9* loss, and still falling*.</Pop>
        </div>
      )}
      <p className="ta-caption">An illustration*, not Kulhad's real path.</p>
    </div>
  );
}

/** Ch4 step 2: a coin machine draws a chart, one flip a day. */
export function Coin({ revealed, done, save }) {
  const reduce = useReducedMotion();
  const total = 60;
  const n = useTicker(total, 45, done.played ? 1 : 0, false);
  const vals = COIN.slice(0, total);
  return (
    <div className="ta-coin">
      <div className="ta-coin-row">
        <motion.span className="ta-coin-face" animate={done.played && n < total && !reduce ? { rotateY: [0, 180, 360] } : { rotateY: 0 }} transition={{ repeat: done.played && n < total ? Infinity : 0, duration: 0.35 }}>
          <PiCoinFill aria-hidden="true" />
        </motion.span>
        <Spark values={vals} w={300} h={130} upto={done.played ? Math.max(1, n) : total} color={revealed ? MUTED : BLUE} label="A mystery chart" />
      </div>
      {!done.played && <Act ghost icon={PiPlayFill} onClick={() => save({ played: true })}>Draw it again, flip by flip</Act>}
      <Hidden revealed={revealed} hint="What drew this? Guess first">
        <Pop className="ta-tag">Heads: up a step. Tails: down a step. No company, no news*.</Pop>
      </Hidden>
    </div>
  );
}

/** Ch4 step 4: 100 traders, 88 turn red. */
export function Grid100() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? 88 : 0);
  useEffect(() => {
    if (reduce) return undefined;
    const t = setInterval(() => setN((v) => (v >= 88 ? v : v + 2)), 30);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <div className="ta-grid100">
      <div className="ta-dots" role="img" aria-label="100 people, 88 shown in red">
        {Array.from({ length: 100 }, (_, k) => <i key={k} className={k < n ? "is-red" : ""} />)}
      </div>
      <p className="ta-big"><b style={{ color: RED }}>87.7%</b> of individual F&amp;O traders made net losses in FY26</p>
      <p className="ta-source">Source: SEBI, study of individual traders in equity F&amp;O, FY25–FY26 (Aug 2026). 88 of 100 dots, rounded.</p>
    </div>
  );
}
