// WinterArc Day 14 v2 Chapter 2 — "The locked boxes", drawn and animated
// with motion.
//   2.1 three drawn boxes (PPF, EPF, NPS); tap one and its lid swings open
//       and its card rises out;
//   2.2 an age slider from 22 to 60: each row's padlock springs open when
//       Arjun reaches the age it fully opens;
//   2.3 three dials: PPF's and EPF's needles settle where they're set, NPS's
//       keeps swinging with the markets; tap a dial for who holds it.
// Saved as state.locks = {open, age, dial}. Rules simplified*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiLockFill, PiLockOpenFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill } from "./winterarcDays815Math";

function Box({ b, open, onTap, i }) {
  const reduce = useReducedMotion();
  return (
    <motion.button type="button" className={`wk14v-box is-${b.id}${open ? " is-open" : ""}`} aria-pressed={open} aria-label={`Open the ${b.label} box`} whileTap={{ scale: 0.96 }} onClick={onTap}>
      <svg viewBox="0 0 90 80" aria-hidden="true" className="wk14v-box-svg">
        <rect x="8" y="30" width="74" height="46" rx="6" className="wk14v-box-body" />
        <g transform="translate(8 30)">
          <motion.g
            initial={false}
            animate={{ rotate: open ? -28 : 0 }}
            transition={reduce ? NONE : { ...SPRING, delay: i * 0.05 }}
            style={{ originX: 0, originY: 1 }}
          >
            <circle r="0" />
            <rect x="0" y="-12" width="74" height="12" rx="4" className="wk14v-box-lid" />
          </motion.g>
        </g>
        <text x="45" y="60" textAnchor="middle" className="wk14v-box-t">{b.label}</text>
      </svg>
    </motion.button>
  );
}

function Dial({ angle, swing, label, on, onTap }) {
  const reduce = useReducedMotion();
  return (
    <motion.button type="button" className={`wk14v-dial${on ? " is-on" : ""}`} aria-pressed={on} whileTap={{ scale: 0.96 }} onClick={onTap}>
      <svg viewBox="-50 -50 100 60" aria-hidden="true">
        <path d="M-40 0 A40 40 0 0 1 40 0" className="wk14v-dial-arc" />
        <g>
          <motion.g
            initial={false}
            animate={swing && !reduce ? { rotate: swing } : { rotate: angle }}
            transition={swing && !reduce ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : reduce ? NONE : SOFT}
          >
            <circle r="0" />
            <line x1="0" y1="0" x2="0" y2="-34" className="wk14v-dial-needle" />
          </motion.g>
        </g>
        <circle r="5" className="wk14v-dial-hub" />
      </svg>
      <strong>{label}</strong>
    </motion.button>
  );
}

export default function LockBoxes({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.locks || {};
  const save = saver(onState, "locks");
  const reduce = useReducedMotion();
  const age = s.age ?? c.start;
  const open = c.boxes.find((b) => b.id === s.open);
  const dial = c.boxes.find((b) => b.id === s.dial);
  const nOpen = c.rows.filter((r) => age >= r.opens).length;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && (
        <>
          <div className="wk10v-stage wk14v-stage wk13v-col">
            <div className="wk14v-boxes">
              {c.boxes.map((b, i) => (
                <Box key={b.id} b={b} i={i} open={s.open === b.id} onTap={() => save({ open: b.id })} />
              ))}
            </div>
            <AnimatePresence mode="wait">
              {open && (
                <motion.div key={open.id} className="wk14v-box-card" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -10 }} transition={reduce ? NONE : SPRING}>
                  <strong>{open.label}</strong>
                  <span>{open.who}</span>
                  <span>{open.rate}</span>
                  <span>{open.extra}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {!open && <p className="wf-out">{c.texts.open_pick}</p>}
        </>
      )}
      {at === 1 && (
        <>
          <div className="wk10v-stage wk14v-stage wk13v-col">
            <div className="wk14v-age">
              <strong>
                <Num value={age} format={(x) => fill(c.texts.age, { age: Math.round(x) })} />
              </strong>
              <small>{fill(c.texts.open_n, { n: nOpen })}</small>
            </div>
            <div className="wk14v-locks">
              {c.rows.map((r) => {
                const isOpen = age >= r.opens;
                const pct = Math.min(100, ((age - c.start) / Math.max(1, r.opens - c.start)) * 100);
                return (
                  <div key={r.id} className={`wk14v-lock-row${isOpen ? " is-open" : ""}`}>
                    <motion.span
                      key={`${r.id}-${isOpen}`}
                      className="wk14v-padlock"
                      initial={reduce ? false : { scale: 0.6, rotate: isOpen ? -20 : 0 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={reduce ? NONE : SPRING}
                    >
                      {isOpen ? <PiLockOpenFill aria-label="open" /> : <PiLockFill aria-label="locked" />}
                    </motion.span>
                    <span className="wk14v-lock-name">{r.label}</span>
                    <span className="wk14v-lock-track">
                      <motion.span initial={false} animate={{ width: `${r.opens === c.start ? 100 : pct}%` }} transition={reduce ? NONE : SOFT} />
                    </span>
                    <small>{r.when}</small>
                  </div>
                );
              })}
            </div>
          </div>
          <label className="wk13v-slider">
            {fill(c.texts.age, { age })}
            <input type="range" min={c.start} max={c.end} step={1} value={age} onChange={(e) => save({ age: Number(e.target.value) })} />
          </label>
          <p className="wf-foot">{c.texts.foot}</p>
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk14v-stage">
            <div className="wk14v-dials">
              {c.boxes.map((b) => (
                <Dial key={b.id} label={b.label} angle={Array.isArray(c.dials[b.id]) ? 0 : c.dials[b.id]} swing={Array.isArray(c.dials[b.id]) ? c.dials[b.id] : null} on={s.dial === b.id} onTap={() => save({ dial: b.id })} />
              ))}
            </div>
          </div>
          <p className="wf-out" aria-live="polite">{dial ? fill(c.texts.dial, { box: dial.label, setter: dial.setter }) : c.texts.dial_pick}</p>
          {dial && dial.id !== "nps" && <p className="wf-out">{dial.rate}</p>}
        </>
      )}
    </div>
  );
}
