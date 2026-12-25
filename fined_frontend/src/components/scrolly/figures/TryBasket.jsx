// /try story, Chapter 1 — "The quiet leak", drawn and animated with motion.
// A basket of ten things, ₹10,000 of today's prices each:
//   1 they drop in one by one;
//   2 the guess slider lifts things out (or puts them back);
//   3 ten years tick by at 5% a year and the basket empties to ₹61,391, while
//     the bank balance never moves.
// Saved as state.guess / state.revealedGuess, like ShrinkingBasket.jsx.
import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiBowlFoodFill, PiCoffeeFill, PiDeviceMobileFill, PiTaxiFill, PiTicketFill } from "react-icons/pi";
import { GUESS_DEFAULT, GUESS_MAX, GUESS_MIN, GUESS_STEP, inr } from "./figureMath";
import { Num } from "./waArt";
import { NONE, SPRING, useTicker } from "./waMotion";
import "./TryBasket.css";

const KINDS = [
  { Icon: PiCoffeeFill, label: "Chai", cls: "is-chai" },
  { Icon: PiTaxiFill, label: "Auto rides", cls: "is-auto" },
  { Icon: PiBowlFoodFill, label: "Thalis", cls: "is-thali" },
  { Icon: PiDeviceMobileFill, label: "Data packs", cls: "is-data" },
  { Icon: PiTicketFill, label: "Movies", cls: "is-movie" },
];
const ITEMS = [...KINDS, ...KINDS].map((k, i) => ({ ...k, x: 62 + (i % 5) * 54, y: i < 5 ? 112 : 64 }));
const YEARS = 10;

export default function TryBasket({ step, state = {}, onState }) {
  const at = Math.min(step ?? 0, 2);
  const reduce = useReducedMotion();
  const guess = state.guess ?? GUESS_DEFAULT;
  const year = useTicker(YEARS, 320, at === 2 ? 1 : 0, false);

  // The "You guessed ₹…" line under step 3 uses the guess as it was when revealed.
  useEffect(() => {
    if (at === 2 && state.revealedGuess !== guess) onState({ revealedGuess: guess });
  }, [at, guess, state.revealedGuess, onState]);

  const worth = at === 0 ? 100000 : at === 1 ? guess : Math.round(100000 / 1.05 ** Math.min(year, YEARS));
  const clamp = (v) => Math.max(GUESS_MIN, Math.min(GUESS_MAX, v));
  const nudge = (d) => onState((cur) => ({ guess: clamp((cur.guess ?? GUESS_DEFAULT) + d) }));

  return (
    <div className="wf-figure">
      <div className="wk16-stats is-two" aria-live="polite">
        <div className="wk10v-stat is-bank">
          <small><PiBankFill aria-hidden="true" /> Bank balance</small>
          <strong>₹1,00,000</strong>
        </div>
        <div className="wk10v-stat">
          <small>{at === 0 ? "Buys today" : at === 1 ? "Your guess: it buys" : `Year ${Math.min(year, YEARS)}: it buys`}</small>
          <strong><Num value={worth} format={(v) => inr(Math.round(v))} /></strong>
        </div>
      </div>
      <div className="wk10v-stage">
        <svg viewBox="0 0 340 190" className="wk22-chart" role="img" aria-label={`A basket holding ${inr(worth)} worth of today's things`}>
          <path d="M70 92 C70 -12 270 -12 270 92" className="tryb-handle" />
          {ITEMS.map(({ Icon, x, y, cls }, i) => {
            const left = Math.max(0, Math.min(1, worth / 10000 - i));
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <motion.g
                  className={`tryb-item ${cls}`}
                  initial={reduce ? false : { y: -110, opacity: 0 }}
                  animate={{ y: left > 0 ? 0 : -46, opacity: left > 0 ? 0.25 + 0.75 * left : 0, rotate: left > 0 ? 0 : i % 2 ? 25 : -25 }}
                  transition={reduce ? NONE : { ...SPRING, delay: at === 0 ? i * 0.09 : 0 }}
                >
                  <circle r="22" />
                  <Icon x="-14" y="-14" size={28} />
                </motion.g>
              </g>
            );
          })}
          <path d="M22 132 H318 L294 180 Q292 186 284 186 H56 Q48 186 46 180 Z" className="tryb-basket" />
          {[80, 125, 170, 215, 260].map((x) => <line key={x} x1={x} x2={170 + (x - 170) * 0.86} y1="140" y2="180" className="tryb-weave" />)}
        </svg>
      </div>
      {at === 1 && (
        <div className="basket-guess-panel" style={{ display: "flex" }}>
          <div className="basket-guess-row">
            <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="Lower guess by ₹1,000" onClick={() => nudge(-GUESS_STEP)}>−</motion.button>
            <input type="range" min={GUESS_MIN} max={GUESS_MAX} step={GUESS_STEP} value={guess} aria-label="Your guess in rupees" onChange={(e) => onState({ guess: clamp(Number(e.target.value)) })} />
            <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="Raise guess by ₹1,000" onClick={() => nudge(GUESS_STEP)}>+</motion.button>
          </div>
          <div className="basket-guess-scale"><span>{inr(GUESS_MIN)}</span><span>{inr(GUESS_MAX)}</span></div>
        </div>
      )}
      {at !== 1 && (
        <p className="wf-out" aria-live="polite">
          {at === 0 ? "Ten things in the basket, ₹10,000 of each. Chai, auto rides, thalis, data packs, movies." : year < YEARS ? "The balance stays put. The basket doesn't." : `Ten years at 5%: ${inr(worth)} worth of today's basket. You guessed ${inr(state.revealedGuess ?? guess)}.`}
        </p>
      )}
    </div>
  );
}
