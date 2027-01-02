// Module A, Chapter 2: a hospital bill goes through three cuts. Money drops
// from the insurer's side to Arjun's. Saved as state.claim =
// { guess, locked, noShare, noRoom, age }.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiHourglassHighFill, PiScissorsFill, PiShieldCheckFill, PiWalletFill } from "react-icons/pi";
import { BILL_LINES, POLICY_A, claimA, inr, premiumFor } from "./collegeW06Math";
import { Num } from "./waArt";
import { PredictMarker } from "./WaKit";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Out, Pick, Press } from "./cc6Kit";

const AGES = [2, 12, 23, 24, 36];

function Stamp({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.em className="cc6-stamp" initial={reduce ? false : { scale: 2.4, rotate: -24, opacity: 0 }} animate={{ scale: 1, rotate: -4, opacity: 1 }} transition={reduce ? NONE : SPRING}>
      <PiScissorsFill aria-hidden="true" /> {children}
    </motion.em>
  );
}

export default function Cc6Claim({ step, state = {}, onState }) {
  const at = stepAt(step, 6);
  const s = state.claim || {};
  const save = saver(onState, "claim");
  const reduce = useReducedMotion();
  const noShare = at === 5 && !!s.noShare;
  const noRoom = at === 5 && !!s.noRoom;
  const age = s.age ?? 2;
  const waiting = at === 6 && age < POLICY_A.wait;
  const r = claimA({ noShare, noRoom, waiting });
  const base = claimA();
  const shown = { room: at >= 2 && !noRoom, items: at >= 3, share: at >= 4 && !noShare };
  const arjun = at >= 4 ? r.patient : (shown.room ? r.roomCut : 0) + (shown.items ? r.notPaid : 0);
  const insurer = r.bill - arjun;
  const premium = premiumFor(noShare, noRoom);
  const off = Math.abs((s.guess ?? 0) - base.insurer);

  return (
    <div className="wf-figure">
      <div className="cc6-policy" aria-label="Arjun's policy">
        <PiShieldCheckFill aria-hidden="true" />
        <span>Cover ₹3,00,000</span>
        <span className={noRoom ? "is-off" : ""}>Room ₹4,000 a day</span>
        <span className={noShare ? "is-off" : ""}>Co-pay 10%</span>
      </div>
      <motion.ul className={`cc6-receipt${waiting ? " is-dim" : ""}`} initial={reduce ? false : { y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
        {BILL_LINES.map((l) => {
          const cut = l.id === "room" && shown.room ? r.roomCut : l.id === "items" && shown.items ? r.notPaid : 0;
          return (
            <li key={l.id} className={cut ? "is-cut" : ""}>
              <span>{l.label}</span>
              <b>{inr(l.amount)}</b>
              {cut > 0 && <Stamp>{inr(cut)} is his</Stamp>}
            </li>
          );
        })}
        <li className="is-total"><span>Total</span><b>{inr(r.bill)}</b>{shown.share && !waiting && <Stamp>10% share, {inr(r.share)}</Stamp>}</li>
      </motion.ul>
      {at >= 2 && (
        <div className="cc6-wallets">
          <div className="is-green"><PiShieldCheckFill aria-hidden="true" /><small>{at < 4 ? "Left for the insurer" : "Insurer pays"}</small><strong><Num value={insurer} format={inr} /></strong></div>
          <motion.div key={arjun} className="is-red" initial={reduce ? false : { scale: 1.08 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}><PiWalletFill aria-hidden="true" /><small>Arjun pays</small><strong><Num value={arjun} format={inr} /></strong></motion.div>
        </div>
      )}
      {at === 0 && <Out>The bill is half of his ₹3,00,000 cover.</Out>}
      {at === 1 && (s.locked ? <Out>{`Locked at ${inr(s.guess)}. Now watch the bill go through the rules.`}</Out> : <PredictMarker id="cc6-claim" label="The insurer pays" min={0} max={150000} step={2500} value={s.guess ?? 75000} onChange={(guess) => save({ guess })} onLock={(guess) => save({ guess, locked: true })} />)}
      {at === 2 && <Out>₹6,000 minus ₹4,000 is ₹2,000 a day. Five days make ₹10,000.</Out>}
      {at === 3 && <Out>₹1,25,000 is left for the insurer to look at.</Out>}
      {at === 4 && <Out>{s.locked ? (off <= 2500 ? "You guessed it almost exactly: ₹1,12,500." : `You guessed ${inr(s.guess)}. That is ${inr(off)} ${s.guess > base.insurer ? "too high" : "too low"}.`) : "The insurer pays ₹1,12,500 of ₹1,50,000."}</Out>}
      {at === 5 && (
        <>
          <div className="wf-act-row">
            <Press ghost={!noShare} aria-pressed={noShare} onClick={() => save({ noShare: !s.noShare })}>{noShare ? "Co-pay removed" : "Remove co-pay"}</Press>
            <Press ghost={!noRoom} aria-pressed={noRoom} onClick={() => save({ noRoom: !s.noRoom })}>{noRoom ? "Room limit removed" : "Remove room limit"}</Press>
          </div>
          <div className="cc6-stat"><span>Price of this policy</span><strong><Num value={premium} format={(v) => `${inr(v)} a year`} /></strong></div>
          <Out>{premium === 6000 ? "Remove a rule to see what changes." : `${inr(premium - 6000)} more every year. ${inr(base.patient - r.patient)} less on this bill.`}</Out>
        </>
      )}
      {at === 6 && (
        <>
          <Pick label="Age of the policy" value={age} onPick={(v) => save({ age: v })} options={AGES.map((a) => ({ id: a, label: `${a} months` }))} />
          <AnimatePresence>{waiting && <motion.div className="cc6-wait" initial={reduce ? false : { scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={reduce ? NONE : SPRING}><PiHourglassHighFill aria-hidden="true" /> {POLICY_A.wait - age} {POLICY_A.wait - age === 1 ? "month" : "months"} still to wait</motion.div>}</AnimatePresence>
          <Out warn={waiting}>{waiting ? "Still inside the waiting period. The insurer pays nothing for this planned surgery." : `The wait is over. The insurer pays ${inr(r.insurer)}.`}</Out>
        </>
      )}
    </div>
  );
}
