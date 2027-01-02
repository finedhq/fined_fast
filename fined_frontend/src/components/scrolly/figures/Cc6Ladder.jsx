// Module B, Chapter 4: stairs from a refusal to the Ombudsman. Arjun climbs as
// the reader scrolls; the one-month wait counts by itself. Saved as
// state.ladder = { asked }.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiEnvelopeSimpleOpenFill, PiPaperPlaneTiltFill } from "react-icons/pi";
import { NONE, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Out, Press, Replay } from "./cc6Kit";
import { Stairs } from "./cc6Scenes";

// Mounted only on its own step, so the month starts when the reader gets here.
function Month() {
  const [run, setRun] = useState(1);
  const day = useTicker(30, 160, run, false);
  return (
    <>
      <Stairs at={2} wait={day} />
      <Replay onClick={() => setRun((r) => r + 1)} />
      <Out>{day >= 30 ? "A month has passed with no good answer. The next stair is open." : "The insurer has one month. A reply he disagrees with also opens the next stair."}</Out>
    </>
  );
}

export default function Cc6Ladder({ step, state = {}, onState }) {
  const at = stepAt(step, 3);
  const s = state.ladder || {};
  const save = saver(onState, "ladder");
  const reduce = useReducedMotion();
  if (at === 2) return <div className="wf-figure"><Month /></div>;
  return (
    <div className="wf-figure">
      <Stairs at={at} wait={0} />
      {at === 1 && <Press ghost={!!s.asked} onClick={() => save({ asked: !s.asked })}>{s.asked ? <PiEnvelopeSimpleOpenFill aria-hidden="true" /> : <PiPaperPlaneTiltFill aria-hidden="true" />} {s.asked ? "Read it again" : "Send: \"Which policy line?\""}</Press>}
      {at === 3 && <div className="cc6-facts">{[["₹0", "fee"], ["1 year", "to apply after the refusal"], ["₹50 lakh", "largest claim"]].map(([b, l], i) => <motion.div key={l} initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.15 }}><strong>{b}</strong><small>{l}</small></motion.div>)}</div>}
      <Out warn={at === 0}>{at === 0 ? "A refusal is the insurer's decision. Arjun can still question it." : at === 1 ? (s.asked ? "Reply: \"Clause 4.2*, illness in the first 30 days.\" But Arjun broke his arm in a fall. That is an accident." : "Ask for the reason before arguing with it.") : "He takes the refusal, his complaint and his papers along."}</Out>
    </div>
  );
}
