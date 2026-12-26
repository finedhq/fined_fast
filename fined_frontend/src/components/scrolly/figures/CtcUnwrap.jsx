// WinterArc Day 27 v2 Chapter 1 — "CTC isn't in-hand", drawn and animated
// with motion.
//   1.1 the offer letter as a gift box of stacked layers; after the guess,
//       "Unwrap" peels each layer off on a spring (employer PF, gratuity,
//       insurance, variable pay), then the monthly in-hand rolls to ₹38,100;
//   1.2 a bonus coin that grows or shrinks for a 100% or 60% year;
//   1.3 two offer bars (fixed + variable) that spring between a good and a
//       bad year.
// Saved as state.ctc = {opened, bonus, year}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiGiftFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr, inrBig } from "./winterarcDays1630Math";

export default function CtcUnwrap({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.ctc || {};
  const save = saver(onState, "ctc");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(c.layers.length, 550, runKey, !!s.opened);
  const fixed = c.ctc - c.layers.reduce((t, l) => t + l.amount, 0);
  const monthly = fixed / 12;
  const inHand = monthly - c.deductions.reduce((t, d) => t + d.amount, 0);
  const fade = (key, text, warn) => (
    <AnimatePresence mode="wait">
      <motion.p key={key} className={`wf-out${warn ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
        {text}
      </motion.p>
    </AnimatePresence>
  );

  if (at === 0) {
    const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
    const gone = runKey ? p : s.opened ? c.layers.length : 0;
    const left = c.ctc - c.layers.slice(0, gone).reduce((t, l) => t + l.amount, 0);
    const done = gone === c.layers.length;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk27-stage wk13v-col">
          <div className="wk27-box">
            <span className="wk27-bow"><PiGiftFill aria-hidden="true" /></span>
            {c.layers.map((l, i) => (
              <AnimatePresence key={l.id}>
                {i >= gone && (
                  <motion.div className={`wk27-layer is-${l.id}`} initial={false} exit={reduce ? { opacity: 0 } : { x: i % 2 ? 160 : -160, rotate: i % 2 ? 12 : -12, opacity: 0, transition: { duration: 0.5 } }}>
                    <span>{l.label}</span>
                    <b>{guessed ? inr(l.amount) : "?"}</b>
                  </motion.div>
                )}
              </AnimatePresence>
            ))}
            <motion.div className="wk27-layer is-fixed" layout={!reduce} transition={reduce ? NONE : SPRING}>
              <span>Fixed pay</span>
              <b>{guessed ? inr(fixed) : "?"}</b>
            </motion.div>
          </div>
          <div className="wk16-stats is-two" aria-live="polite">
            <div className="wk10v-stat">
              <small>Still in the box</small>
              <strong><Num value={left} format={(v) => inr(Math.round(v / 100) * 100)} /></strong>
            </div>
            <div className="wk10v-stat is-profit">
              <small>In hand each month</small>
              <strong>{done ? <Num value={inHand} format={(v) => inr(Math.round(v / 100) * 100)} /> : "?"}</strong>
            </div>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={!guessed || (runKey > 0 && p < c.layers.length)}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ opened: true });
          }}
        >
          <PiGiftFill aria-hidden="true" /> {s.opened ? c.texts.again : c.texts.unwrap}
        </motion.button>
        {fade(done ? "d" : guessed ? "u" : "g", done ? c.texts.done : guessed ? c.texts.unwrap + "." : c.texts.guess_first)}
      </div>
    );
  }

  if (at === 1) {
    const full = s.bonus !== "part";
    const variable = c.layers.find((l) => l.id === "var").amount * (full ? 1 : 0.6);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk27-stage">
          <div className="wk27-bonus">
            <motion.div className="wk27-coin" initial={false} animate={{ scale: full ? 1 : 0.72, rotate: full ? 0 : -12 }} transition={reduce ? NONE : SPRING}>
              ₹
            </motion.div>
            <div className="wk26-amts">
              <span className="is-debt">
                Fixed <b>{inr(fixed)}</b>
              </span>
              <span className="is-equity">
                Bonus <b><Num value={variable} format={(v) => inr(Math.round(v))} /></b>
              </span>
              <span>
                Year's pay <b><Num value={fixed + variable} format={(v) => inr(Math.round(v))} /></b>
              </span>
            </div>
          </div>
        </div>
        <Seg label="Bonus" value={full ? "full" : "part"} onPick={(v) => save({ bonus: v })} options={[{ id: "full", label: c.texts.full }, { id: "part", label: c.texts.part }]} />
        {fade(full ? "f" : "p", full ? c.texts.full_out : c.texts.part_out, !full)}
      </div>
    );
  }

  const bad = s.year === "bad";
  const pay = (o) => o.fixed + o.variable * (bad ? 0.6 : 1);
  const max = 620000;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk27-stage wk13v-col">
        {Object.entries(c.offers).map(([k, o]) => (
          <div key={k} className="wk27-offer">
            <span>{o.label}</span>
            <div className="wk27-track">
              <motion.i className="is-fixed" initial={false} animate={{ width: `${(o.fixed / max) * 100}%` }} transition={reduce ? NONE : SOFT} />
              <motion.i className="is-var" initial={false} animate={{ width: `${((o.variable * (bad ? 0.6 : 1)) / max) * 100}%` }} transition={reduce ? NONE : SOFT} />
            </div>
            <b><Num value={pay(o)} format={(v) => inrBig(Math.round(v))} /></b>
          </div>
        ))}
        <div className="wk10v-legend wk27-legend">
          <span className="is-fixed">Fixed</span>
          <span className="is-var">Bonus paid</span>
        </div>
      </div>
      <Seg label="Year" value={bad ? "bad" : "good"} onPick={(v) => save({ year: v })} options={[{ id: "good", label: c.texts.good }, { id: "bad", label: c.texts.bad }]} />
      {fade(bad ? "b" : "g", bad ? c.texts.bad_out : c.texts.good_out, bad)}
    </div>
  );
}
