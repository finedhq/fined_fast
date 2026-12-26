// WinterArc Day 29 v2 Chapter 2 — "Three starting points", drawn and animated
// with motion: pick a path and its month splits 50/30/20 into three jars;
// after the guess three emergency jars race (and tie); then each path's first
// step on a card that turns over. Saved as state.paths = {path, raced}; the
// builder in Chapter 3 starts from the chosen path. Amounts made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBackpackFill, PiBriefcaseFill, PiConfettiFill, PiHouseFill, PiLaptopFill, PiPiggyBankFill, PiPlayFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr } from "./winterarcDays1630Math";

const ICON = { backpack: PiBackpackFill, laptop: PiLaptopFill, briefcase: PiBriefcaseFill };
const JARS = [
  { id: "needs", label: "Needs", pct: 50, Icon: PiHouseFill },
  { id: "wants", label: "Wants", pct: 30, Icon: PiConfettiFill },
  { id: "save", label: "Saved", pct: 20, Icon: PiPiggyBankFill },
];

export default function ThreePaths({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.paths || {};
  const save = saver(onState, "paths");
  const reduce = useReducedMotion();
  const path = c.paths.find((p) => p.id === s.path) || c.paths[1];
  const guessed = at === 1 && state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const raced = guessed && !!s.raced;
  const Me = ICON[path.icon];
  const part = (pct) => (path.income * pct) / 100;
  let out;
  if (at === 0) out = fill(c.texts.split, { n: inr(part(50)), w: inr(part(30)), s: inr(part(20)) });
  else if (at === 1) out = !guessed ? c.texts.guess_first : raced ? c.texts.race : c.texts.ready;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk29-stage">
        {at === 0 && (
          <>
            <motion.div key={path.id} className={`wk29-me is-${path.id}`} initial={reduce ? false : { scale: 0.6, y: -14 }} animate={{ scale: 1, y: 0 }} transition={reduce ? NONE : SPRING}>
              <Me aria-hidden="true" /> <b><Num value={path.income} format={(v) => `${inr(Math.round(v / 100) * 100)} a month`} /></b>
            </motion.div>
            <div className="wk29-jars">
              {JARS.map(({ id, label, pct, Icon }) => (
                <div key={id} className={`wk29-pot is-${id}`}>
                  <div><motion.i key={path.id} initial={reduce ? false : { height: "0%" }} animate={{ height: `${pct * 1.6}%` }} transition={reduce ? NONE : { ...SPRING, delay: 0.1 }} /><Icon aria-hidden="true" /></div>
                  <small>{label} {pct}%</small>
                  <b><Num value={part(pct)} format={(v) => inr(Math.round(v / 10) * 10)} /></b>
                </div>
              ))}
            </div>
          </>
        )}
        {at === 1 && (
          <div className="wk29-jars">
            {c.paths.map((p) => {
              const Icon = ICON[p.icon];
              return (
                <div key={p.id} className="wk29-pot is-save">
                  <div><motion.i initial={false} animate={{ height: raced ? "100%" : "0%" }} transition={reduce || !raced ? NONE : { duration: 2.2, ease: "linear" }} /><Icon aria-hidden="true" /></div>
                  <small>{p.label}</small>
                  <b>{inr(p.income * 1.5)}</b>
                  <small>{inr(p.income * 0.2)} a month</small>
                </div>
              );
            })}
          </div>
        )}
        {at === 2 && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={path.id} className={`wk29-first is-${path.id}`} initial={reduce ? false : { rotateY: 90 }} animate={{ rotateY: 0 }} exit={reduce ? undefined : { rotateY: -90, transition: { duration: 0.12 } }} transition={reduce ? NONE : SPRING}>
              <Me aria-hidden="true" />
              <strong>{path.label}, {inr(path.income)}</strong>
              <p>{path.first}</p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
      {at !== 1 && <Seg label="Starting point" value={path.id} onPick={(v) => save({ path: v })} options={c.paths.map((p) => ({ id: p.id, label: p.label }))} />}
      {at === 1 && guessed && (
        <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={() => { save({ raced: false }); setTimeout(() => save({ raced: true }), 60); }}>
          <PiPlayFill aria-hidden="true" /> {raced ? c.again : c.race}
        </motion.button>
      )}
      {out && (
        <AnimatePresence mode="wait">
          <motion.p key={out} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }} transition={{ delay: raced && !reduce ? 2.1 : 0 }}>
            {out}
          </motion.p>
        </AnimatePresence>
      )}
    </div>
  );
}
