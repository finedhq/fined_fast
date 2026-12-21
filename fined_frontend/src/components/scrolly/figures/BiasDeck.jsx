// WinterArc Day 20 v2 Chapter 3 — "Your own brain", drawn and animated with
// motion.
//   3.1 four bias cards (anchoring, confirmation, recency, overconfidence)
//       flip on a spring to show an icon and an everyday thought;
//   3.2 the reader picks three of six rules; each pick flies onto a "My money
//       rules" card that builds beside the chips (no marks);
//   3.3 "Next event" deals a bad day (a fall, a frenzy, a "can't lose" tip);
//       the rules on the card that would help glow and pulse, the rest dim.
// Saved as state.bias = {flipped, picks, event}.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiAnchorFill, PiArrowsClockwiseBold, PiClockCounterClockwiseFill, PiCrownFill, PiMagnifyingGlassFill, PiNotePencilFill } from "react-icons/pi";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, rulesFor } from "./winterarcDays1630Math";

const ICON = { anchor: PiAnchorFill, confirm: PiMagnifyingGlassFill, recent: PiClockCounterClockwiseFill, over: PiCrownFill };

function RulesCard({ c, picks, lit }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk20-card">
      <strong>
        <PiNotePencilFill aria-hidden="true" /> {c.texts.card}
      </strong>
      <ol>
        <AnimatePresence>
          {picks.map((id) => {
            const r = c.rules.find((x) => x.id === id);
            const on = lit ? lit.includes(id) : null;
            return (
              <motion.li
                key={id}
                className={on === null ? "" : on ? "is-lit" : "is-dim"}
                initial={reduce ? false : { opacity: 0, x: -30, scale: 0.9 }}
                animate={{ opacity: on === false ? 0.45 : 1, x: 0, scale: on && !reduce ? [1, 1.06, 1] : 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                transition={reduce ? NONE : SPRING}
              >
                {r.label}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
}

export default function BiasDeck({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.bias || {};
  const save = saver(onState, "bias");
  const reduce = useReducedMotion();
  const flipped = s.flipped || [];
  const picks = s.picks || [];

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk20-stage wk13v-col">
          <div className="wk20-biases">
            {c.biases.map((b) => {
              const on = flipped.includes(b.id);
              const Icon = ICON[b.id];
              return (
                <motion.button
                  key={b.id}
                  type="button"
                  className={`wk20-bias${on ? " is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() => !on && save({ flipped: [...flipped, b.id] })}
                  whileTap={{ scale: 0.97 }}
                  initial={false}
                  animate={{ rotateY: on ? [90, 0] : 0 }}
                  transition={reduce ? NONE : SPRING}
                >
                  <motion.i initial={false} animate={on && !reduce ? { rotate: [0, -12, 12, 0] } : { rotate: 0 }} transition={{ duration: 0.6 }}>
                    <Icon aria-hidden="true" />
                  </motion.i>
                  <strong>{b.name}</strong>
                  {on ? <span>{b.line}</span> : <span className="is-q">Tap to flip</span>}
                </motion.button>
              );
            })}
          </div>
        </div>
        <p className="wf-out" aria-live="polite">{flipped.length === c.biases.length ? c.texts.all : c.texts.flip}</p>
      </div>
    );
  }

  if (at === 1) {
    const left = c.pickMax - picks.length;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk20-stage wk20-rules-stage">
          <div className="wk20-rules">
            {c.rules.map((r) => {
              const on = picks.includes(r.id);
              return (
                <motion.button
                  key={r.id}
                  type="button"
                  className={`wk16-check${on ? " is-on" : ""}`}
                  aria-pressed={on}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => save({ picks: on ? picks.filter((p) => p !== r.id) : picks.length < c.pickMax ? [...picks, r.id] : picks })}
                >
                  <span>{r.label}</span>
                </motion.button>
              );
            })}
          </div>
          <RulesCard c={c} picks={picks} />
        </div>
        <p className="wf-out" aria-live="polite">{left > 0 ? fill(c.texts.pick, { left }) : c.texts.done}</p>
      </div>
    );
  }

  const i = s.event ?? 0;
  const ev = c.events[i % c.events.length];
  const lit = rulesFor(picks, ev);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk20-stage wk13v-col">
        <AnimatePresence mode="wait">
          <motion.div key={ev.id} className="wk20-event" initial={reduce ? false : { y: -30, opacity: 0, rotate: -3 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={reduce ? NONE : SPRING}>
            {ev.label}
          </motion.div>
        </AnimatePresence>
        <RulesCard c={c} picks={picks} lit={lit} />
      </div>
      <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!picks.length} onClick={() => save({ event: i + 1 })}>
        <PiArrowsClockwiseBold aria-hidden="true" /> {c.texts.next}
      </motion.button>
      <p className={`wf-out${picks.length && !lit.length ? " is-warn" : ""}`} aria-live="polite">{!picks.length ? c.texts.empty : lit.length ? fill(c.texts.some, { n: lit.length }) : c.texts.none}</p>
    </div>
  );
}
