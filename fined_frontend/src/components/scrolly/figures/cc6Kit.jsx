// Small pieces the Week 6 figures share: the step index, saved state, the
// fading result line and a press button. Motion stops with reduced motion.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowClockwiseBold, PiUserFill } from "react-icons/pi";
import { NONE, SPRING } from "./waMotion";

export function Out({ children, warn }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.p key={String(children)} className={`wf-out${warn ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
        {children}
      </motion.p>
    </AnimatePresence>
  );
}

export function Press({ ghost, children, ...rest }) {
  return (
    <motion.button type="button" className={`wf-act${ghost ? " wf-act--ghost" : ""}`} whileTap={{ scale: 0.97 }} {...rest}>
      {children}
    </motion.button>
  );
}

/** Two to four choices, one pressed. */
export function Pick({ label, options, value, onPick }) {
  return (
    <div className="wf-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <motion.button key={String(o.id)} type="button" whileTap={{ scale: 0.97 }} className={`wf-seg-btn${value === o.id ? " is-on" : ""}`} aria-pressed={value === o.id} onClick={() => onPick(o.id)}>
          {o.label}
        </motion.button>
      ))}
    </div>
  );
}

/** A round badge with an icon; it pops in and can be dimmed. */
export function Badge({ icon: Icon = PiUserFill, label, tone = "violet", dim, pulse }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={`cc6-badge is-${tone}`} initial={reduce ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: pulse && !reduce ? [1, 1.12, 1] : 1, opacity: dim ? 0.35 : 1 }} transition={reduce ? NONE : pulse ? { duration: 0.5 } : SPRING}>
      <span><Icon aria-hidden="true" /></span>
      <small>{label}</small>
    </motion.div>
  );
}

/** The small "Play again" button under a figure that plays by itself. */
export function Replay({ onClick, children = "Play again" }) {
  return <button type="button" className="cc6-replay" onClick={onClick}><PiArrowClockwiseBold aria-hidden="true" /> {children}</button>;
}
