// WinterArc Day 16 v2 Chapter 1 — "What one cup earns" (Kulhad Co.*), drawn
// and animated with motion.
//   1.1 a steaming clay cup with a ₹20 tag; after the reader's guess, "Split"
//       sends ten ₹2 coins flying into six jars (tea & milk, cup, staff, rent,
//       power, profit) and the profit jar glows;
//   1.2 one outlet: "Run a month" fills a 30-day calendar with cups while
//       cups, revenue and profit counters roll;
//   1.3 the whole company: a tall revenue column of coins beside a short
//       profit column and a margin ring; "Rent +₹1 a cup" knocks half the
//       profit coins off to a landlord and the ring drops 10% → 5%.
// Saved as state.cup = {split, ran, rent}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBuildingsFill, PiPlayFill, PiCoinsFill } from "react-icons/pi";
import { Num, ShopArt } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { companyYear, inr, inrBig, outletMonth } from "./winterarcDays1630Math";

const JAR_W = 50;
const jarX = (i) => 12 + i * 56;
const JAR_Y = 150;

function Cup({ x = 180, y = 30, steam = true }) {
  const reduce = useReducedMotion();
  return (
    <g transform={`translate(${x - 30} ${y})`}>
      {steam &&
        [8, 22, 36].map((sx, i) => (
          <motion.path
            key={sx}
            d={`M${sx + 6} 8 q6 -8 0 -16 q-6 -8 0 -16`}
            className="wk16-steam"
            initial={{ opacity: 0.2, y: 4 }}
            animate={reduce ? { opacity: 0.6, y: 0 } : { opacity: [0.2, 0.8, 0.2], y: [4, -2, 4] }}
            transition={reduce ? NONE : { repeat: Infinity, duration: 2.2, delay: i * 0.4 }}
          />
        ))}
      <path d="M0 14 L60 14 L52 70 Q30 78 8 70 Z" className="wk16-clay" />
      <ellipse cx="30" cy="14" rx="30" ry="6" className="wk16-rim" />
      <ellipse cx="30" cy="15" rx="25" ry="4" className="wk16-tea" />
      <path d="M10 40 Q30 46 50 40" className="wk16-band" />
    </g>
  );
}

function SplitScene({ c, split, runKey }) {
  const reduce = useReducedMotion();
  const coins = [];
  c.parts.forEach((p, i) => {
    for (let k = 0; k < p.amount / 2; k += 1) coins.push({ jar: i, k });
  });
  return (
    <svg viewBox="0 0 340 210" className="wk16-svg" role="img" aria-label={split ? c.parts.map((p) => `${p.label} ₹${p.amount}`).join(", ") : "A ₹20 cup of chai"}>
      <Cup x={170} y={8} />
      <g transform="translate(212 20)">
        <rect width="54" height="24" rx="12" className="wk16-tag" />
        <text x="27" y="16.5" textAnchor="middle" className="wk16-tag-t">₹20</text>
      </g>
      {c.parts.map((p, i) => {
        const isProfit = p.id === "profit";
        return (
          <g key={p.id} transform={`translate(${jarX(i)} ${JAR_Y})`}>
            <motion.rect
              width={JAR_W}
              height="34"
              rx="8"
              className={`wk16-jar${isProfit ? " is-profit" : ""}`}
              initial={false}
              animate={split && isProfit && !reduce ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={reduce ? NONE : { delay: 1.6, duration: 0.5 }}
              style={{ transformOrigin: `${JAR_W / 2}px 17px` }}
            />
            <text x={JAR_W / 2} y="49" textAnchor="middle" className="wk16-jar-l">{p.label}</text>
            <AnimatePresence>
              {split && (
                <motion.text
                  key={`a${runKey}`}
                  x={JAR_W / 2}
                  y="23"
                  textAnchor="middle"
                  className={`wk16-jar-v${isProfit ? " is-profit" : ""}`}
                  initial={reduce ? false : { opacity: 0, y: -40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={reduce ? NONE : { ...SPRING, delay: 0.9 + i * 0.1 }}
                >
                  ₹{p.amount}
                </motion.text>
              )}
            </AnimatePresence>
          </g>
        );
      })}
      {split &&
        !reduce &&
        coins.map((co, n) => (
          <motion.g
            key={`${runKey}-${n}`}
            initial={{ x: 170, y: 60, opacity: 0, scale: 0.5 }}
            animate={{ x: [170, 170 + (jarX(co.jar) + JAR_W / 2 - 170) * 0.5, jarX(co.jar) + JAR_W / 2], y: [60, 40, JAR_Y + 8 - co.k * 4], opacity: [0, 1, 0], scale: [0.5, 1, 0.8] }}
            transition={{ duration: 0.9, delay: n * 0.07, ease: "easeInOut" }}
          >
            <circle r="8" className="wa-coin" />
            <text y="3.5" textAnchor="middle" className="wa-coin-t" style={{ fontSize: 8 }}>₹2</text>
          </motion.g>
        ))}
    </svg>
  );
}

function MonthScene({ c, p }) {
  const reduce = useReducedMotion();
  const days = c.shop.days;
  return (
    <svg viewBox="0 0 340 170" className="wk16-svg" role="img" aria-label={`Day ${p} of ${days}`}>
      <defs>
        <symbol id="wk16-shop" viewBox="0 0 200 200">
          <ShopArt />
        </symbol>
      </defs>
      <use href="#wk16-shop" x="6" y="20" width="130" height="130" />
      {Array.from({ length: days }, (_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const on = i < p;
        return (
          <g key={i} transform={`translate(${156 + col * 30} ${14 + row * 30})`}>
            <rect width="26" height="26" rx="6" className={`wk16-day${on ? " is-on" : ""}`} />
            {on && (
              <motion.path
                d="M8 9 L18 9 L16.5 20 Q13 22 9.5 20 Z"
                className="wk16-mini-cup"
                initial={reduce ? false : { scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={reduce ? NONE : SPRING}
                style={{ transformOrigin: "13px 15px" }}
              />
            )}
            {!on && (
              <text x="13" y="17" textAnchor="middle" className="wk16-day-n">{i + 1}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function CompanyScene({ c, rent, runKey }) {
  const reduce = useReducedMotion();
  const base = companyYear({ price: c.price, profitPerCup: 2, cups: c.shop.cups, days: c.shop.days, outlets: c.outlets });
  const now = companyYear({ price: c.price, profitPerCup: 2, cups: c.shop.cups, days: c.shop.days, outlets: c.outlets, extraCost: rent ? c.rentShock : 0 });
  const revCoins = 20; // each coin = ₹2 crore
  const profCoins = Math.round(base.profit / 2e7);
  const keep = Math.round(now.profit / 2e7);
  return (
    <svg viewBox="0 0 340 200" className="wk16-svg" role="img" aria-label={`Revenue ${inrBig(now.revenue)}, profit ${inrBig(now.profit)}`}>
      <text x="70" y="192" textAnchor="middle" className="wk16-col-l">Revenue</text>
      <text x="160" y="192" textAnchor="middle" className="wk16-col-l">Profit</text>
      {Array.from({ length: revCoins }, (_, i) => (
        <motion.ellipse
          key={`r${i}`}
          cx="70"
          cy={170 - i * 7.5}
          rx="26"
          ry="6"
          className="wk16-stack"
          initial={reduce ? false : { opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? NONE : { ...SOFT, delay: i * 0.03 }}
        />
      ))}
      {Array.from({ length: profCoins }, (_, i) => {
        const gone = i >= keep;
        return (
          <motion.ellipse
            key={`p${i}-${runKey}`}
            cx="160"
            cy={170 - i * 7.5}
            rx="26"
            ry="6"
            className="wk16-stack is-profit"
            initial={reduce ? false : { opacity: 0, y: -40 }}
            animate={gone ? { opacity: reduce ? 0 : [1, 1, 0], x: reduce ? 0 : [0, 60, 120], y: reduce ? 0 : [0, -60, -30] } : { opacity: 1, x: 0, y: 0 }}
            transition={reduce ? NONE : gone ? { duration: 0.9, delay: 0.1 } : { ...SOFT, delay: 0.7 + i * 0.1 }}
          />
        );
      })}
      <g transform="translate(262 120)" className={`wk16-landlord${rent ? " is-on" : ""}`}>
        <g transform="translate(-20 -22)">
          <PiBuildingsFill size={40} />
        </g>
        <text y="34" textAnchor="middle" className="wk16-col-l">Landlord</text>
      </g>
      <g transform="translate(262 40)">
        <circle r="28" className="wk16-ring-bg" />
        <motion.circle r="28" className="wk16-ring" initial={false} animate={{ pathLength: now.margin / 100 }} transition={reduce ? NONE : SOFT} style={{ rotate: -90 }} />
        <text y="5" textAnchor="middle" className="wk16-ring-t">{Math.round(now.margin)}%</text>
        <text y="44" textAnchor="middle" className="wk16-col-l">Margin</text>
      </g>
    </svg>
  );
}

export default function CupSplit({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.cup || {};
  const save = saver(onState, "cup");
  const reduce = useReducedMotion();
  const [splitKey, setSplitKey] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [rentKey, setRentKey] = useState(0);
  const p = useTicker(c.shop.days, 80, runKey, !!s.ran);
  const days = runKey ? p : s.ran ? c.shop.days : 0;
  const m = outletMonth({ price: c.price, profitPerCup: 2, cups: c.shop.cups, days });

  if (at === 0) {
    const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk16-stage">
          <SplitScene c={c} split={!!s.split && guessed} runKey={splitKey} />
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={!guessed}
          onClick={() => {
            setSplitKey((k) => k + 1);
            save({ split: true });
          }}
        >
          <PiCoinsFill aria-hidden="true" /> {s.split ? c.texts.again : c.texts.split}
        </motion.button>
        <AnimatePresence mode="wait">
          <motion.p key={s.split && guessed ? "done" : "wait"} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
            {!guessed ? c.texts.guess_first : s.split ? c.texts.split_done : c.texts.split + "."}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  if (at === 1) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk16-stage">
          <MonthScene c={c} p={days} />
        </div>
        <div className="wk16-stats" aria-live="polite">
          <div className="wk10v-stat">
            <small>Cups sold</small>
            <strong><Num value={m.sold} format={(v) => Math.round(v).toLocaleString("en-IN")} /></strong>
          </div>
          <div className="wk10v-stat">
            <small>Revenue</small>
            <strong><Num value={m.revenue} format={(v) => inr(Math.round(v))} /></strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>Profit</small>
            <strong><Num value={m.profit} format={(v) => inr(Math.round(v))} /></strong>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < c.shop.days}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ ran: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.ran ? c.texts.rerun : c.texts.run}
        </motion.button>
        {days === c.shop.days && <p className="wf-out">{c.texts.ran}</p>}
      </div>
    );
  }

  const y = companyYear({ price: c.price, profitPerCup: 2, cups: c.shop.cups, days: c.shop.days, outlets: c.outlets, extraCost: s.rent ? c.rentShock : 0 });
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk16-stage">
        <CompanyScene c={c} rent={!!s.rent} runKey={rentKey} />
      </div>
      <div className="wk16-stats is-two" aria-live="polite">
        <div className="wk10v-stat">
          <small>Revenue a year</small>
          <strong><Num value={y.revenue / 1e7} format={(v) => `₹${Math.round(v)} crore`} /></strong>
        </div>
        <div className="wk10v-stat is-profit">
          <small>Profit a year</small>
          <strong><Num value={y.profit / 1e7} format={(v) => `₹${Math.round(v)} crore`} /></strong>
        </div>
      </div>
      <motion.button
        type="button"
        className={`wf-act${s.rent ? " is-alt" : ""}`}
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          setRentKey((k) => k + 1);
          save({ rent: !s.rent });
        }}
      >
        <PiBuildingsFill aria-hidden="true" /> {s.rent ? c.texts.rent_off : c.texts.rent}
      </motion.button>
      <p className={`wf-out${s.rent ? " is-warn" : ""}`} aria-live="polite">{s.rent ? c.texts.shocked : c.texts.normal}</p>
    </div>
  );
}
