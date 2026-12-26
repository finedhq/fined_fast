// WinterArc Day 28 v2 Chapter 1 — "Salary on the stairs", drawn and animated
// with motion. Seven stairs, one per tax slab; the money on each stair is
// coloured in and pays only that stair's rate.
//   1.1 a ₹75,000 cut slides Arjun down the stairs;
//   1.2 the rebate stamp springs on and his tax rolls to ₹0;
//   1.3 after the guess, a friend's ₹15 lakh fills four stairs, one by one.
// Saved as state.stairs = {cut, rebate}. Pay amounts made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiMinusCircleFill, PiSealCheckFill, PiUserFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr, SLABS, salaryTax, slabParts } from "./winterarcDays1630Math";

const W = 46;
const X0 = 10;
const top = (i) => 150 - i * 19;

function Stairs({ income, who, tag, reduce }) {
  const parts = slabParts(income);
  const at = Math.min(6, Math.floor(Math.max(0, income - 1) / 400000));
  const x = X0 + Math.min(income / 400000, 6.9) * W;
  return (
    <svg viewBox="0 0 342 190" className="wk28-svg" role="img" aria-label={`${inr(income)} on the tax stairs: ${parts.filter((p) => p.amount).map((p) => `${inr(p.amount)} at ${p.rate}%`).join(", ")}`}>
      {SLABS.map((s, i) => (
        <g key={s.rate}>
          <rect x={X0 + i * W} y={top(i)} width={W} height={170 - top(i)} className="wk28-stair" />
          <motion.rect x={X0 + i * W} y={top(i)} height={170 - top(i)} className={`wk28-fill is-${i}`} initial={false} animate={{ width: Math.min(1, parts[i].amount / 400000) * W }} transition={reduce ? NONE : { ...SOFT, delay: i * 0.15 }} />
          <text x={X0 + i * W + W / 2} y={164} textAnchor="middle" className="wk28-rate">{s.rate}%</text>
          <text x={X0 + i * W} y={184} textAnchor="middle" className="wk28-lakh">{i ? `${i * 4}L` : "₹0"}</text>
        </g>
      ))}
      <motion.g initial={false} animate={{ x, y: top(at) }} transition={reduce ? NONE : SPRING} className="wk28-me">
        <line y1="0" y2="-10" />
        <circle cy="-22" r="13" />
        <PiUserFill x={-8} y={-30} size={16} color="#fff" />
        {tag && <text x={x > 230 ? -20 : 20} y="-18" textAnchor={x > 230 ? "end" : "start"}>{who}</text>}
      </motion.g>
    </svg>
  );
}

export default function TaxStairs({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.stairs || {};
  const save = saver(onState, "stairs");
  const reduce = useReducedMotion();
  const guessed = at === 2 && state.guesses?.[steps?.[2]?.step_id] !== undefined;
  const t = salaryTax(at === 2 ? c.friend : c.arjun);
  const cut = at !== 0 || !!s.cut;
  const income = at === 2 ? (guessed ? t.taxable : 0) : cut ? t.taxable : c.arjun;
  const tax = at === 2 ? t.total : at === 1 && s.rebate ? 0 : t.slab;
  const out = at === 0 ? (cut ? "after" : "before") : at === 1 ? (s.rebate ? "rebated" : "norebate") : guessed ? "friend" : "guess_first";
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk28-stage">
        <Stairs income={income} who={at === 2 ? "Friend" : "Arjun"} tag={at !== 2 || guessed} reduce={reduce} />
        <AnimatePresence>
          {at === 1 && s.rebate && (
            <motion.div className="wk28-stamp" initial={reduce ? false : { scale: 2.2, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: -10, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
              <PiSealCheckFill aria-hidden="true" /> Rebate
            </motion.div>
          )}
        </AnimatePresence>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>{at === 0 && !cut ? "Pay" : "Taxable income"}</small>
            <strong>{at === 2 && !guessed ? "?" : <Num value={income} format={(v) => inr(Math.round(v / 1000) * 1000)} />}</strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>{at === 2 ? "Tax with cess" : "Tax for the year"}</small>
            <strong>{(at === 0 && !cut) || (at === 2 && !guessed) ? "?" : <Num value={tax} format={(v) => inr(Math.round(v / 10) * 10)} />}</strong>
          </div>
        </div>
      </div>
      {at === 0 && (
        <motion.button type="button" className={`wf-act${cut ? " wf-act--ghost" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ cut: !cut })}>
          <PiMinusCircleFill aria-hidden="true" /> {cut ? c.texts.uncut : c.texts.cut}
        </motion.button>
      )}
      {at === 1 && (
        <motion.button type="button" className={`wf-act${s.rebate ? " wf-act--ghost" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ rebate: !s.rebate })}>
          <PiSealCheckFill aria-hidden="true" /> {s.rebate ? c.texts.unrebate : c.texts.rebate}
        </motion.button>
      )}
      <AnimatePresence mode="wait">
        <motion.p key={out} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {c.texts[out]}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{c.foot}</p>
    </div>
  );
}
