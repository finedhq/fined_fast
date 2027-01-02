// Module B, Chapter 3: cashless or pay first, as a path Arjun walks along.
// Saved as state.day = { walk, c1, c3, papers, back }.
import { motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiClockFill, PiCoinsFill, PiFileTextFill, PiFolderOpenFill, PiHospitalFill, PiHouseFill, PiIdentificationCardFill, PiPaperPlaneTiltFill, PiPillFill, PiReceiptFill, PiUserFill } from "react-icons/pi";
import { NONE, SOFT, SPRING, useAfter } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Badge, Out, Press } from "./cc6Kit";
import { MoneyPath } from "./cc6Scenes";

const CASH = [[PiHospitalFill, "Right hospital", "This hospital works with his insurer. That is what makes cashless possible."], [PiIdentificationCardFill, "Shows card", "He shows his policy card and ID at the insurance desk."], [PiPaperPlaneTiltFill, "Hospital asks", "The hospital sends the doctor's estimate to the insurer and asks for approval."], [PiHouseFill, "Goes home", "The insurer gives the final approval. Arjun pays only his own part."]];
const BACK = [[PiHospitalFill, "Treated", "He goes to the nearest hospital and gets treated."], [PiReceiptFill, "Pays the bill", "He pays everything himself and collects every paper."], [PiPaperPlaneTiltFill, "Sends the claim", "He fills in the claim form and sends it with the papers."], [PiCoinsFill, "Money back", "The insurer pays the approved part into his bank account."]];
const PAPERS = [["bill", PiReceiptFill, "Final bill with every line"], ["paid", PiCoinsFill, "Payment receipts"], ["summary", PiFileTextFill, "Discharge summary"], ["rx", PiPillFill, "Prescriptions and medicine bills"], ["tests", PiFileTextFill, "Test reports"]];

function Path({ stops, at, onNext }) {
  const reduce = useReducedMotion();
  const last = stops.length - 1;
  return (
    <>
      <div className="cc6-path">
        <div className="cc6-road"><motion.i initial={false} animate={{ width: `${(at / last) * 100}%` }} transition={reduce ? NONE : SOFT} /></div>
        <motion.b className="cc6-walker" initial={false} animate={{ left: `${12.5 + (at / last) * 75}%` }} transition={reduce ? NONE : SPRING} aria-hidden="true"><PiUserFill /></motion.b>
        {stops.map(([Icon, label], i) => <Badge key={label} icon={Icon} label={label} tone={i <= at ? "green" : "violet"} dim={i > at} pulse={i === at} />)}
      </div>
      <Press ghost={at === last} onClick={() => onNext(at === last ? 0 : at + 1)}>{at === last ? "Start again" : "Next stop"}</Press>
      <Out>{stops[at][2]}</Out>
    </>
  );
}

function Clock({ hours, label, run, onRun, doneText }) {
  const reduce = useReducedMotion();
  const done = useAfter(run, hours * 900);
  return (
    <div className="cc6-clock">
      <svg viewBox="0 0 100 100" role="img" aria-label={`${hours} hour limit`}>
        <circle cx="50" cy="50" r="40" fill="#fff" stroke="#e6e1ec" strokeWidth="9" />
        {run > 0 && <motion.circle key={run} cx="50" cy="50" r="40" fill="none" stroke={done ? "#10b981" : "#4100bc"} strokeWidth="9" strokeLinecap="round" transform="rotate(-90 50 50)" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: hours * 0.9, ease: "linear" }} />}
        <text x="50" y="58" textAnchor="middle" className="cc6-t is-clock">{hours} hr</text>
      </svg>
      <small>{label}</small>
      <Press ghost={run > 0} onClick={onRun}><PiClockFill aria-hidden="true" /> {run ? "Again" : "Start"}</Press>
      <em>{run ? (done ? doneText : "Waiting…") : "\u00a0"}</em>
    </div>
  );
}

export default function Cc6ClaimDay({ step, state = {}, onState }) {
  const at = stepAt(step, 4);
  const s = state.day || {};
  const save = saver(onState, "day");
  const reduce = useReducedMotion();
  const papers = s.papers || [];

  if (at === 1 || at === 3)
    return (
      <div className="wf-figure">
        <p className="wf-note">{at === 1 ? "The cashless way." : "The pay-first way."}</p>
        {at === 1 ? <Path key="c" stops={CASH} at={s.walk || 0} onNext={(walk) => save({ walk })} /> : <Path key="b" stops={BACK} at={s.back || 0} onNext={(back) => save({ back })} />}
      </div>
    );
  if (at === 2)
    return (
      <div className="wf-figure">
        <div className="cc6-clocks">
          <Clock hours={1} label="Yes or no to cashless" run={s.c1 || 0} onRun={() => save({ c1: (s.c1 || 0) + 1 })} doneText="Decision due" />
          <Clock hours={3} label="Final approval to go home" run={s.c3 || 0} onRun={() => save({ c3: (s.c3 || 0) + 1 })} doneText="Approval due" />
        </div>
        <Out>If the insurer is late on the second clock, it must bear any extra charge the hospital adds.</Out>
      </div>
    );
  if (at === 4)
    return (
      <div className="wf-figure">
        <div className="cc6-papers">
          {PAPERS.map(([id, Icon, label]) => {
            const on = papers.includes(id);
            return <motion.button key={id} type="button" aria-pressed={on} className={on ? "is-on" : ""} whileTap={{ scale: 0.97 }} initial={false} animate={{ x: on && !reduce ? [0, 12, 0] : 0 }} transition={reduce ? NONE : { duration: 0.35 }} onClick={() => save({ papers: on ? papers.filter((p) => p !== id) : [...papers, id] })}><Icon aria-hidden="true" /> {label}{on && <PiCheckCircleFill aria-hidden="true" />}</motion.button>;
          })}
          <motion.div key={papers.length} initial={reduce ? false : { scale: 1.15 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}><PiFolderOpenFill aria-hidden="true" /><strong>{papers.length} of {PAPERS.length}</strong></motion.div>
        </div>
        <Out>{papers.length === PAPERS.length ? "The folder is full. He also keeps a photo of each paper." : "Tap a paper to put it in the folder."}</Out>
      </div>
    );
  return <MoneyPath />;
}
