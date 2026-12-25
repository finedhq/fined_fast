// WinterArc Day 26 v2 Chapter 3 — "Your sample mix", drawn and animated
// with motion. No marks, no advice: a rule of thumb to think with.
//   3.1 pick how far away the goal is; the donut springs to a sample equity
//       share (10 / 40 / 70%);
//   3.2 pick how you'd feel in a −30% year; the share shifts (−20 / 0 / +10);
//   3.3 "Stress test": the equity slice cracks and shrinks 30% while the rest
//       grows 7%; the result rolls; ± steps adjust the equity share.
// Saved as state.mix = {years, nerves, equity, stressed}. Rule made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiLightningFill, PiMinusBold, PiPlusBold } from "react-icons/pi";
import Donut from "./Donut";
import { Seg } from "./WaKit";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, mixReturn, sampleEquity } from "./winterarcDays1630Math";

export default function MixBuilder({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.mix || {};
  const save = saver(onState, "mix");
  const reduce = useReducedMotion();
  const years = s.years ?? 15;
  const nerves = at === 0 ? "hold" : s.nerves ?? "hold";
  const suggested = sampleEquity(years, nerves, c.rule);
  const eq = at === 2 ? s.equity ?? suggested : suggested;
  const stressed = at === 2 && !!s.stressed;
  const shown = stressed ? { equity: eq * (1 + c.stress.equity / 100), rest: (100 - eq) * (1 + c.stress.rest / 100) } : { equity: eq, rest: 100 - eq };
  const signed = (v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}`;
  const change = mixReturn({ equity: eq, rest: 100 - eq }, { equity: c.stress.equity, rest: c.stress.rest });

  return (
    <div className="wf-figure">
      <motion.p className="wf-note" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>{c.notes[at]}</motion.p>
      <div className="wk10v-stage wk26-stage">
        <div className="wk26-row">
          <motion.div animate={stressed && !reduce ? { rotate: [0, -3, 3, -2, 0] } : { rotate: 0 }} transition={{ duration: 0.5 }}>
            <Donut
              parts={[
                { id: "equity", label: "Equity", tone: "equity", value: shown.equity },
                { id: "rest", label: "Debt and cash", tone: "debt", value: shown.rest },
              ]}
              total={100 + (stressed ? 0 : 0)}
              value={stressed ? 100 + change : eq} format={(v) => (stressed ? `₹${Math.round(v * 1000).toLocaleString("en-IN")}` : `${Math.round(v)}%`)}
              sub={stressed ? "from ₹1 lakh" : "equity"}
            />
          </motion.div>
          <div className="wk26-amts">
            <span className="is-equity">
              Equity <b>{Math.round(eq)}%</b>
            </span>
            <span className="is-debt">
              Debt and cash <b>{Math.round(100 - eq)}%</b>
            </span>
            <AnimatePresence>
              {stressed && (
                <motion.span key="hit" className="is-warn" initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
                  <PiLightningFill aria-hidden="true" /> {signed(change)}%
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {at === 0 && <Seg label="Goal" value={years} onPick={(v) => save({ years: v, equity: undefined })} options={c.years} />}
      {at === 1 && <Seg label="Nerves" value={nerves} onPick={(v) => save({ nerves: v, equity: undefined })} options={c.nerves} />}
      {at === 2 && (
        <div className="wf-act-row">
          <div className="wf-stepper" role="group" aria-label="Equity share">
            <span className="wf-stepper-label">Equity</span>
            <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="10% less equity" disabled={eq <= 0} onClick={() => save({ equity: Math.max(0, eq - 10) })}>
              <PiMinusBold aria-hidden="true" />
            </motion.button>
            <strong>{Math.round(eq)}%</strong>
            <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="10% more equity" disabled={eq >= 100} onClick={() => save({ equity: Math.min(100, eq + 10) })}>
              <PiPlusBold aria-hidden="true" />
            </motion.button>
          </div>
          <motion.button type="button" className={`wf-act${stressed ? " wf-act--ghost" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ stressed: !stressed })}>
            <PiLightningFill aria-hidden="true" /> {stressed ? c.texts.unstress : c.texts.stress}
          </motion.button>
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.p key={`${at}-${eq}-${stressed}`} className={`wf-out${stressed ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {stressed ? fill(c.texts.stressed, { p: signed(change) }) : fill(c.texts.sample, { e: Math.round(eq), r: Math.round(100 - eq) })}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{c.texts.foot}</p>
    </div>
  );
}
