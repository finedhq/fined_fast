// WinterArc Day 26 v2 Chapter 2 — "Drift and rebalance", drawn and animated
// with motion.
//   2.1 "Play the year": the 60/40 donut drifts to ≈65/35 while the two
//       amounts roll to ₹78,000 and ₹42,800;
//   2.2 after the guess, the equity slice pulses and a −30% test bar shows
//       the drifted mix losing more than the plan would;
//   2.3 "Rebalance": coins fly from the equity side to debt and the donut
//       springs back to 60/40.
// Saved as state.drift = {played, rebalanced}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowsLeftRightBold, PiPlayFill } from "react-icons/pi";
import Donut from "./Donut";
import { Num } from "./waArt";
import { NONE, SPRING, useAfter } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr } from "./winterarcDays1630Math";

export default function DriftPie({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.drift || {};
  const save = saver(onState, "drift");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const grown = useAfter(runKey, 300);
  const after = { equity: c.start.equity * (1 + c.year.equity / 100), debt: c.start.debt * (1 + c.year.debt / 100) };
  const tot = after.equity + after.debt;
  const move = after.equity - (tot * c.target) / 100;

  let now = c.start;
  if (at === 0) now = grown || (s.played && !runKey) ? after : c.start;
  if (at === 1) now = after;
  if (at === 2) now = s.rebalanced ? { equity: after.equity - move, debt: after.debt + move } : after;
  const total = now.equity + now.debt;
  const eqPct = (now.equity / total) * 100;
  const guessed = at === 1 && state.guesses?.[steps?.[1]?.step_id] !== undefined;

  return (
    <div className="wf-figure">
      <motion.p className="wf-note" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>{c.notes[at]}</motion.p>
      <div className="wk10v-stage wk26-stage">
        <div className="wk26-row">
          <motion.div animate={guessed && !reduce ? { scale: [1, 1.05, 1] } : { scale: 1 }} transition={{ duration: 0.6, repeat: guessed ? 2 : 0 }}>
            <Donut
              parts={[
                { id: "equity", label: "Equity", tone: "equity", value: now.equity },
                { id: "debt", label: "Debt", tone: "debt", value: now.debt },
              ]}
              value={eqPct} format={(v) => `${Math.round(v)}%`}
              sub="equity"
            />
          </motion.div>
          <div className="wk26-amts">
            <span className="is-equity">
              Equity <b><Num value={now.equity} format={(v) => inr(Math.round(v / 10) * 10)} /></b>
            </span>
            <span className="is-debt">
              Debt <b><Num value={now.debt} format={(v) => inr(Math.round(v / 10) * 10)} /></b>
            </span>
            <AnimatePresence>
              {at === 2 && s.rebalanced && !reduce && (
                <motion.i key="coins" className="wk26-coins" initial={{ x: 0, opacity: 1 }} animate={{ x: [0, 40, 80], y: [0, -16, 24], opacity: [1, 1, 0] }} transition={{ duration: 0.9 }}>
                  ₹
                </motion.i>
              )}
            </AnimatePresence>
            {at === 1 && guessed && (
              <motion.span className="is-warn" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : SPRING}>
                A −30% equity year now costs the pile about {(eqPct * 0.3).toFixed(1)}%, against {(c.target * 0.3).toFixed(0)}% at 60/40.
              </motion.span>
            )}
          </div>
        </div>
      </div>
      {at === 0 && (
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
      )}
      {at === 2 && (
        <motion.button type="button" className={`wf-act${s.rebalanced ? " wf-act--ghost" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ rebalanced: !s.rebalanced })}>
          <PiArrowsLeftRightBold aria-hidden="true" /> {s.rebalanced ? c.texts.undo : c.texts.rebalance}
        </motion.button>
      )}
      <AnimatePresence mode="wait">
        <motion.p
          key={`${at}-${s.played}-${s.rebalanced}-${guessed}`}
          className={`wf-out${at === 1 && guessed ? " is-warn" : ""}`}
          aria-live="polite"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
        >
          {at === 0 ? (s.played ? c.texts.played : c.texts.play + ".") : at === 1 ? (guessed ? c.texts.more : c.texts.guess_first) : s.rebalanced ? c.texts.rebalanced : c.texts.rebalance + "."}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
