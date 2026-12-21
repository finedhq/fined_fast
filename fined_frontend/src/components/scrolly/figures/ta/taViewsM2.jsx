// Drawn scenes for TA Course 1 · Module 2. Every price is made-up*.
import { motion, useReducedMotion } from "motion/react";
import { PiSteeringWheelFill, PiNewspaperFill, PiSealCheckFill, PiChartLineUpBold, PiPlayFill, PiCloudRainFill, PiGlobeHemisphereEastFill, PiBankFill, PiFactoryFill, PiChatCircleDotsFill } from "react-icons/pi";
import { DAILY, KULHAD_DAY } from "../../../livechart/chartData";
import { barsFor } from "../../../livechart/series";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { Act, Candle, Hidden, Pop, RED, Spark } from "./taKit";
import { wiggle } from "./taMath";

const CLOSES = DAILY.map((b) => b.close);
const DAYLINE = KULHAD_DAY.map((b) => b.close);
const COIN = barsFor({ series: "coin" }).map((b) => b.close);

/** Ch1 step 1: the wheel stays, the car around it changes. */
export function Wheel() {
  const cars = ["Hatchback", "SUV", "Auto-rickshaw", "Hatchback"];
  const k = useTicker(cars.length - 1, 1100, 1, false);
  return (
    <div className="ta-wheel">
      <motion.div key={k} className="ta-car" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={SOFT}>{cars[k]}</motion.div>
      <PiSteeringWheelFill className="ta-wheel-icon" aria-hidden="true" />
      <p className="ta-caption">Same wheel, same pedals. Different car.</p>
      <div className="ta-two">
        <span className="ta-chip">One chart skill</span>
        <span className="ta-chip">Any price history</span>
      </div>
    </div>
  );
}

const ASSETS = [
  { name: "Kulhad Co.* share", values: CLOSES, homework: "Profits and debt", Icon: PiFactoryFill },
  { name: "Gold*", values: wiggle(60, 7, 100, 2, 0.15), homework: "World news", Icon: PiGlobeHemisphereEastFill },
  { name: "Rupee–dollar*", values: wiggle(60, 11, 83, 0.4, 0.01), homework: "Interest rates", Icon: PiBankFill },
  { name: "Coffee*", values: wiggle(60, 23, 50, 3, 0), homework: "Rainfall and harvests", Icon: PiCloudRainFill },
];
/** Ch1 steps 2–3: four assets, one kind of chart; then their very different homework. */
export function Assets({ s, done, save }) {
  const reduce = useReducedMotion();
  const stamped = done.stamped;
  return (
    <div className="ta-assets">
      <div className="ta-asset-grid">
        {ASSETS.map((a, k) => (
          <motion.div key={a.name} className={`ta-asset${s.homework ? " is-homework" : ""}`} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: k * 0.12 }}>
            <strong>{a.name}</strong>
            {s.homework ? (
              <span className="ta-homework"><a.Icon aria-hidden="true" /> {a.homework}</span>
            ) : (
              <Spark values={a.values} w={140} h={54} label={`${a.name} made-up price line`} />
            )}
            {!s.homework && stamped && <Pop delay={0.2 + k * 0.2} className="ta-stamp"><PiSealCheckFill aria-hidden="true" /> price history</Pop>}
          </motion.div>
        ))}
      </div>
      {s.homework && <Pop delay={0.7} className="ta-tag"><PiChartLineUpBold aria-hidden="true" /> Four kinds of homework. One way to read all four charts.</Pop>}
      {!s.homework && !stamped && <Act icon={PiSealCheckFill} onClick={() => save({ stamped: true })}>Check each one</Act>}
      {!s.homework && stamped && <Pop delay={1.1} className="ta-tag">Prices over time, plus how much traded. Same chart every time.</Pop>}
    </div>
  );
}

/** Ch1 step 4: a calm price and a wild one, both made-up. */
export function CalmWild() {
  return (
    <div className="ta-two-charts">
      <div><strong>Calm*</strong><Spark values={wiggle(70, 5, 50, 0.6, 0.02)} w={200} h={110} label="A calm made-up price" /></div>
      <div><strong>Wild*</strong><Spark values={wiggle(70, 5, 50, 6, 0.02)} w={200} h={110} color={RED} label="A wild made-up price" /></div>
      <Pop delay={1.2} className="ta-tag">Neither label says what it is. Know what you're looking at first.</Pop>
    </div>
  );
}

const PILLARS = ["News is in the price", "How, more than why", "Prices trend", "Habits repeat"];

function PillarScene({ k, crack, revealed }) {
  const reduce = useReducedMotion();
  if (!crack) {
    if (k === 0) {
      return (
        <div className="ta-scene">
          <motion.span className="ta-pricetag" initial={{ y: 0 }} animate={{ y: reduce ? -12 : [0, -12] }} transition={{ delay: 0.3 }}>₹65.1* → ₹69.9*</motion.span>
          <motion.span className="ta-paper" initial={reduce ? false : { x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={reduce ? NONE : { ...SOFT, delay: 1.2 }}><PiNewspaperFill aria-hidden="true" /> Results out</motion.span>
          <Pop delay={1.8} className="ta-caption">The price moved first. The paper came later.</Pop>
        </div>
      );
    }
    if (k === 1) {
      return (
        <div className="ta-scene ta-why">
          <span className="is-faded">Why? ……</span>
          <strong>How: ₹65.1* → ₹69.9*, on more than 4× a usual day's volume*</strong>
        </div>
      );
    }
    if (k === 2) {
      const steps = CLOSES.slice(0, 81);
      return <div className="ta-scene"><Spark values={steps} w={300} h={110} label="Kulhad's made-up climb from January to April" /><Pop delay={1} className="ta-caption">About ₹48* in January to above ₹60* by April, in steps.</Pop></div>;
    }
    return (
      <div className="ta-scene ta-loops">
        <span className="ta-chip is-green">Price runs up → many rush in</span>
        <span className="ta-chip is-red">Price drops → many rush out</span>
        <Hidden revealed={revealed} hint="Which idea is about the move? Guess first">
          <Pop className="ta-caption">Habits can draw similar shapes again. Can, not must.</Pop>
        </Hidden>
      </div>
    );
  }
  if (k === 0) return <div className="ta-scene"><Spark values={DAYLINE} w={300} h={110} label="Results day, every five minutes: flat all morning, jump after noon" /><Pop delay={1} className="ta-caption">Flat all morning. Numbers out around noon*. Then the jump.</Pop></div>;
  if (k === 1) {
    const r = [50, 50.2, 49.9, 50.1, 53, 55.5, 56, 55.2, 52, 50.4, 50.1, 50.3];
    return (
      <div className="ta-scene">
        <Spark values={r} w={300} h={110} label="A made-up rumour jump and fall back" />
        <div className="ta-two"><Pop delay={0.6} className="ta-chip"><PiChatCircleDotsFill aria-hidden="true" /> Rumour: big order*</Pop><Pop delay={1.4} className="ta-chip is-red">Rumour false. Back down*.</Pop></div>
      </div>
    );
  }
  if (k === 2) return <div className="ta-scene"><Spark values={CLOSES.slice(100, 200)} w={300} h={110} label="Kulhad's made-up peak at 81.6 then slide to 67.1" /><Pop delay={1} className="ta-caption is-red">₹81.6* on 21 Aug, ₹67.1* by 1 Oct. The staircase ended.</Pop></div>;
  return (
    <div className="ta-scene">
      <Spark values={COIN.slice(0, 120)} w={300} h={110} label="The coin-flip chart from Module 1" />
      <motion.span className="ta-stamp is-big" initial={{ opacity: 1 }} animate={{ opacity: reduce ? 0.3 : [1, 1, 0.25] }} transition={{ duration: 2.5 }}>pattern?</motion.span>
      <p className="ta-caption">Coin flips*: shapes with nothing behind them.</p>
    </div>
  );
}

/** Ch2 and Ch4: a "TA" roof on four dashed pillars marked assumption. */
export function Pillars({ s, revealed }) {
  const reduce = useReducedMotion();
  const k = s.pillar;
  return (
    <div className="ta-pillars">
      <div className="ta-roof">Technical analysis</div>
      <div className="ta-pillar-row">
        {PILLARS.map((p, j) => {
          const up = s.crack ? true : j <= k;
          const cracked = s.crack && j <= k;
          return (
            <motion.div key={p} className={`ta-pillar${j === k ? " is-on" : ""}${cracked ? " is-cracked" : ""}`}
              initial={false} animate={{ height: up ? 120 : 24, rotate: cracked && j === k && !reduce ? [0, -2, 2, -1] : 0 }} transition={reduce ? NONE : SPRING}>
              <small>{j + 1}</small><span>{p}</span><em>assumption</em>
            </motion.div>
          );
        })}
      </div>
      <PillarScene k={k} crack={s.crack} revealed={revealed} />
    </div>
  );
}

/** Ch3 step 4: the whole day sums up to four numbers, then one candle. */
export function Ohlc({ done, save }) {
  const nums = [["Open", 65.1], ["High", 70.5], ["Low", 63.9], ["Close", 69.9]];
  return (
    <div className="ta-ohlc">
      {!done.summed && <Spark values={DAYLINE} w={320} h={120} label="Results day, every five minutes" />}
      {!done.summed && <Act icon={PiPlayFill} onClick={() => save({ summed: true })}>Sum it up</Act>}
      {done.summed && (
        <div className="ta-ohlc-row">
          <div className="ta-ohlc-cards">{nums.map(([t, v], j) => <Pop key={t} delay={j * 0.25} className="ta-num"><small>{t}</small><b>₹{v}*</b></Pop>)}</div>
          <Pop delay={1.3} className="ta-one-candle">
            <svg viewBox="0 0 80 200" role="img" aria-label="The day as one candle"><Candle o={65.1} h={70.5} l={63.9} c={69.9} x={40} lo={63.5} hi={71} /></svg>
            <small>Module 3: the day as one shape</small>
          </Pop>
        </div>
      )}
    </div>
  );
}
