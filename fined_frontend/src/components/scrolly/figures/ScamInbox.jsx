// WinterArc Day 21 v2 Chapter 2 — "Spot the flags", drawn and animated with
// motion.
//   2.1 a phone inbox of six messages; tap one, then stamp Red flag or Looks
//       OK; the stamp thumps down on a spring, shakes if wrong, and the tell
//       that gives it away appears (practice, no marks);
//   2.2 a board of four tells: grey until the reader guesses, then each
//       lights up with how many inbox messages used it, the guarantee pulsing;
//   2.3 a "Today's profit" screenshot: each tap of Edit rolls the number to
//       something bigger, with a pencil flicking across.
// Saved as state.inbox = {stamps, pick, edits}. All messages made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiFlagFill, PiPencilSimpleFill, PiWarningFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr } from "./winterarcDays1630Math";

export default function ScamInbox({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.inbox || {};
  const save = saver(onState, "inbox");
  const reduce = useReducedMotion();
  const [shake, setShake] = useState(null);
  const stamps = s.stamps || {};

  if (at === 0) {
    const pick = c.messages.find((m) => m.id === s.pick);
    const stamp = (red) => {
      if (!pick) return;
      const right = red === pick.scam;
      if (!right) {
        setShake(pick.id);
        setTimeout(() => setShake(null), 600);
      }
      save({ stamps: { ...stamps, [pick.id]: { red, right } } });
    };
    const done = Object.keys(stamps).length;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk21-stage">
          <div className="wk20-phone wk21-inbox">
            {c.messages.map((m) => {
              const st = stamps[m.id];
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  className={`wk21-row${s.pick === m.id ? " is-on" : ""}`}
                  aria-pressed={s.pick === m.id}
                  onClick={() => save({ pick: m.id })}
                  whileTap={{ scale: 0.98 }}
                  animate={shake === m.id && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <small>{m.from}</small>
                  <span>{m.text}</span>
                  <AnimatePresence>
                    {st && (
                      <motion.b
                        key={String(st.red)}
                        className={`wk21-stamp ${st.red ? "is-red" : "is-ok"}`}
                        initial={reduce ? false : { scale: 2.2, rotate: -25, opacity: 0 }}
                        animate={{ scale: 1, rotate: -10, opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        transition={reduce ? NONE : { ...SPRING, stiffness: 260, damping: 14 }}
                      >
                        {st.red ? "RED FLAG" : "OK"}
                      </motion.b>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </div>
        <div className="wf-act-row">
          <motion.button type="button" className="wf-act wf-act--warn" whileTap={{ scale: 0.97 }} disabled={!pick} onClick={() => stamp(true)}>
            <PiFlagFill aria-hidden="true" /> {c.texts.red}
          </motion.button>
          <motion.button type="button" className="wf-act wf-act--ghost" whileTap={{ scale: 0.97 }} disabled={!pick} onClick={() => stamp(false)}>
            <PiCheckCircleFill aria-hidden="true" /> {c.texts.ok}
          </motion.button>
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={`${s.pick}-${stamps[s.pick]?.red}`} className={`wf-out${pick && stamps[pick.id] && !stamps[pick.id].right ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}>
            {pick && stamps[pick.id] ? `${stamps[pick.id].right ? c.texts.right : c.texts.wrong} ${c.why[pick.tell]}` : `${c.texts.pick} ${done}/${c.messages.length} stamped.`}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk21-stage wk13v-col">
          <div className="wk21-tells">
            {c.tells.map((t, i) => {
              const n = c.messages.filter((m) => m.tell === t.id).length;
              const big = t.id === "guarantee";
              return (
                <motion.div
                  key={t.id}
                  className={`wk21-tell${guessed ? " is-on" : ""}${guessed && big ? " is-big" : ""}`}
                  initial={false}
                  animate={guessed && big && !reduce ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  transition={reduce ? NONE : { delay: 0.2 + i * 0.15, duration: 0.5, repeat: guessed && big ? 2 : 0 }}
                >
                  <PiWarningFill aria-hidden="true" />
                  <strong>{t.label}</strong>
                  <small>{guessed ? `${n} message${n === 1 ? "" : "s"} in the inbox` : "?"}</small>
                </motion.div>
              );
            })}
          </div>
        </div>
        <p className="wf-out" aria-live="polite">{guessed ? c.texts.tells_out : c.texts.guess_first}</p>
      </div>
    );
  }

  const edits = s.edits || 0;
  const value = c.screenshot[Math.min(edits, c.screenshot.length - 1)];
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk21-stage">
        <div className="wk21-shot">
          <small>Trading app · screenshot*</small>
          <span>{c.texts.shot}</span>
          <strong>
            <Num value={value} format={(v) => `+${inr(Math.round(v))}`} />
          </strong>
          <AnimatePresence>
            {edits > 0 && (
              <motion.span key={edits} className="wk21-pencil" initial={reduce ? false : { x: -90, opacity: 0, rotate: -20 }} animate={{ x: 90, opacity: [0, 1, 0], rotate: 10 }} transition={reduce ? NONE : { duration: 0.7 }}>
                <PiPencilSimpleFill aria-hidden="true" />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
      <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={() => save({ edits: (edits + 1) % (c.screenshot.length + 1) || 1 })}>
        <PiPencilSimpleFill aria-hidden="true" /> {c.texts.edit}
      </motion.button>
      {edits > 0 && <p className="wf-out is-warn" aria-live="polite">{c.texts.edited}</p>}
    </div>
  );
}
