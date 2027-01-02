// Module B, Chapter 2: the application form. The health answer, what it leads
// to four years later, the nominee, and updating the name.
// Saved as state.form = { ending, updated }.
import { motion, useReducedMotion } from "motion/react";
import { PiBabyFill, PiFileMagnifyingGlassFill, PiPencilSimpleFill, PiSealCheckFill, PiUserFill, PiUsersFill, PiXCircleFill } from "react-icons/pi";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Badge, Out, Pick, Press } from "./cc6Kit";
import { Nominee } from "./cc6Scenes";

function Sheet({ children }) {
  const reduce = useReducedMotion();
  return <motion.div className="cc6-sheet" initial={reduce ? false : { y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}><strong>Nirmal Health* · application</strong>{children}</motion.div>;
}

export default function Cc6Form({ step, steps, state = {}, onState }) {
  const at = stepAt(step, 3);
  const s = state.form || {};
  const save = saver(onState, "form");
  const reduce = useReducedMotion();
  const guess = state.guesses?.[steps?.[0]?.step_id];
  const ending = s.ending || "hid";
  const told = ending === "told";

  if (at === 0)
    return (
      <div className="wf-figure">
        <Sheet>
          <p><small>Name</small>Arjun, 22</p>
          <p><small>Smokes?</small>No</p>
          <p className="is-field"><small>Any past illness?</small>
            <motion.span key={guess ? "yes" : "no"} initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={reduce ? NONE : { duration: 1.1 }}>{guess ? "Asthma at 15, no treatment now" : "\u00a0"}</motion.span>
            <motion.i animate={reduce ? undefined : guess ? { x: 150, opacity: 0 } : { y: [0, -4, 0] }} transition={guess ? { duration: 1.1 } : { repeat: Infinity, duration: 1.2 }}><PiPencilSimpleFill aria-hidden="true" /></motion.i>
          </p>
        </Sheet>
        <Out>{guess ? "The insurer may raise the price, add a wait, or say no. Arjun will know before he pays." : "The pen is waiting. What should he write?"}</Out>
      </div>
    );
  if (at === 1)
    return (
      <div className="wf-figure">
        <Pick label="What he wrote" value={ending} onPick={(v) => save({ ending: v })} options={[{ id: "hid", label: "He left it out" }, { id: "told", label: "He wrote it down" }]} />
        <div className="cc6-records">
          <motion.div key={ending} initial={reduce ? false : { rotateY: 90 }} animate={{ rotateY: 0 }} transition={reduce ? NONE : SPRING}><small>The form</small><b>{told ? "Asthma at 15" : "No past illness"}</b></motion.div>
          <motion.span animate={reduce ? undefined : { x: [-12, 12, -12] }} transition={{ repeat: Infinity, duration: 2.4 }}><PiFileMagnifyingGlassFill aria-hidden="true" /></motion.span>
          <div><small>Old hospital record</small><b>Asthma at 15</b></div>
        </div>
        <motion.div key={`v${ending}`} className={`cc6-verdict ${told ? "is-ok" : "is-no"}`} initial={reduce ? false : { scale: 1.8, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: -2, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 }}>{told ? <PiSealCheckFill aria-hidden="true" /> : <PiXCircleFill aria-hidden="true" />}{told ? "They match" : "They don't match"}</motion.div>
        <Out warn={!told}>{told ? "He declared it and waited 36 months, so asthma is covered now. The insurer pays by the policy's usual rules." : "The insurer can say he hid it, and refuse the claim. The whole bill could be his."}</Out>
      </div>
    );
  if (at === 2) return <Nominee />;
  return (
    <div className="wf-figure">
      <div className="cc6-family">
        <Badge icon={PiUserFill} label="Arjun, 32" /><Badge icon={PiUsersFill} label="His wife" tone="amber" /><Badge icon={PiBabyFill} label="Their child" tone="amber" />
      </div>
      <Sheet>
        <p className="is-field"><small>Nominee</small><span className={s.updated ? "is-struck" : ""}>His mother</span>{s.updated && <motion.b initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SOFT}> His wife</motion.b>}</p>
      </Sheet>
      <Press ghost={!!s.updated} onClick={() => save({ updated: !s.updated })}><PiPencilSimpleFill aria-hidden="true" /> {s.updated ? "Undo" : "Tell the insurer in writing"}</Press>
      <Out>{s.updated ? "Done. The insurer now has the right name on record." : "The insurer still has the name from ten years ago."}</Out>
    </div>
  );
}
