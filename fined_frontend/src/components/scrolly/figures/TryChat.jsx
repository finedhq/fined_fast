// /try story, Chapter 2 — "The group chat". Step 1: a phone where friends'
// messages pop in one by one, then Arjun's reply (the reader's own pick in the
// story). After that, the live chart he opens to check them. Made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBellSlashFill } from "react-icons/pi";
import LiveChartFigure from "./LiveChartFigure";
import { NONE, SPRING, useTicker } from "./waMotion";

export default function TryChat({ step = 0, steps, state = {}, config: c }) {
  const reduce = useReducedMotion();
  const shown = useTicker(c.messages.length, 900, 1, false);
  if (step > 0) return <LiveChartFigure step={step - 1} config={c.chart} />;

  const pick = state.guesses?.[steps?.[0]?.step_id];
  const pop = { initial: reduce ? false : { opacity: 0, y: 14, scale: 0.9 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: reduce ? NONE : SPRING };
  return (
    <div className="wf-figure">
      <div className="wk10v-stage wk20-stage">
        <div className="wk20-phone">
          <div className="wk20-phone-top">
            <strong>{c.group}</strong>
          </div>
          <div className="wk20-msgs" aria-live="polite">
            <AnimatePresence>
              {c.messages.slice(0, shown).map((m, i) => (
                <motion.div key={i} className="wk20-msg" {...pop}>
                  <small>{m.who}</small>
                  {m.text}
                </motion.div>
              ))}
              {c.replies[pick] && (
                <motion.div key="reply" className="wk20-msg is-me" {...pop}>
                  <small>Arjun</small>
                  {c.replies[pick]}
                </motion.div>
              )}
              {pick === "mute" && (
                <motion.div key="mute" className="wk20-msg" {...pop}>
                  <PiBellSlashFill aria-hidden="true" /> {c.muted}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <p className="wf-out" aria-live="polite">{c.notes[pick] || c.notes.wait}</p>
    </div>
  );
}
