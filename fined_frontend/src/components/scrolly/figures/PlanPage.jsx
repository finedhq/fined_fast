// WinterArc Day 29 v2 Chapter 1 — "Arjun's page", drawn and animated with
// motion: a page on a clipboard that the reader writes line by line, a gap
// that lights up after the guess, and an umbrella jar that fills to a target.
// Saved as state.page = {lines, add}. Amounts made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiConfettiFill, PiHouseFill, PiPencilSimpleFill, PiPlantFill, PiUmbrellaFill, PiWalletFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, monthsToFill } from "./winterarcDays1630Math";

const ICON = { money: PiWalletFill, house: PiHouseFill, plant: PiPlantFill, umbrella: PiUmbrellaFill, confetti: PiConfettiFill };

export default function PlanPage({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.page || {};
  const save = saver(onState, "page");
  const reduce = useReducedMotion();
  const n = at === 0 ? s.lines ?? 1 : c.lines.length;
  const all = n === c.lines.length;
  const guessed = at === 1 && state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const add = s.add ?? c.adds[0];
  const target = c.bills * 3;
  const months = monthsToFill(target, c.have, add);
  let out;
  if (at === 0) out = all ? c.texts.adds_up : c.texts.writing;
  else if (at === 1) out = guessed ? c.texts.found : c.texts.guess_first;
  else out = fill(c.texts.months, { a: inr(add), m: months, f: inr(c.fun - (add - c.adds[0])) });
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk29-stage">
        {at < 2 ? (
          <div className="wk29-page">
            <i className="wk29-clip" aria-hidden="true" />
            <strong>My money plan</strong>
            <ul>
              <AnimatePresence initial={false}>
                {c.lines.slice(0, n).map((l) => {
                  const Icon = ICON[l.icon];
                  const lit = guessed && l.id === "jar";
                  return (
                    <motion.li key={l.id} className={lit ? "is-lit" : ""} initial={reduce ? false : { opacity: 0, y: -22, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0, scale: lit && !reduce ? [1, 1.05, 1] : 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : lit ? { duration: 0.5 } : SPRING}>
                      <Icon aria-hidden="true" /> <span>{l.label}{lit && <em>until when?</em>}</span> <b>{l.value}</b>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </div>
        ) : (
          <div className="wk29-target">
            <svg viewBox="0 0 160 170" className="wk29-jar" role="img" aria-label={`${inr(c.have)} of ${inr(target)} saved`}>
              <defs><clipPath id="wk29-jarclip"><rect x="26" y="34" width="108" height="124" rx="20" /></clipPath></defs>
              <rect x="42" y="14" width="76" height="18" rx="6" className="wk29-lid" />
              <g clipPath="url(#wk29-jarclip)">
                <motion.rect x="26" width="108" height="124" className="wk29-fill" initial={reduce ? false : { y: 158 }} animate={{ y: 158 - (c.have / target) * 124 }} transition={reduce ? NONE : SOFT} />
                <motion.rect key={add} x="26" width="108" height="8" className="wk29-drop" initial={reduce ? false : { y: 30 }} animate={{ y: 158 - ((c.have + add) / target) * 124 }} transition={reduce ? NONE : SPRING} />
              </g>
              <rect x="26" y="34" width="108" height="124" rx="20" className="wk29-glass" />
              <text x="80" y="62" textAnchor="middle">{inr(target)}</text>
            </svg>
            <div className="wk10v-stat is-profit"><small>Months to a full jar</small><strong><Num value={months} format={(v) => `${Math.round(v)}`} /></strong></div>
          </div>
        )}
      </div>
      {at === 0 && (
        <motion.button type="button" className={`wf-act${all ? " wf-act--ghost" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ lines: all ? 1 : n + 1 })}>
          <PiPencilSimpleFill aria-hidden="true" /> {all ? "Write it again" : c.texts.add}
        </motion.button>
      )}
      {at === 2 && <Seg label="Into the jar each month" value={add} onPick={(v) => save({ add: v })} options={c.adds.map((a) => ({ id: a, label: `${inr(a)} a month` }))} />}
      <AnimatePresence mode="wait">
        <motion.p key={out} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {out}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
