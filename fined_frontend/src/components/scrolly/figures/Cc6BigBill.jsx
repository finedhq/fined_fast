// Module A, Chapter 3: the cover is a glass. What doesn't fit spills to Arjun.
// The pour happens after the reader's guess; the last step tries bigger
// glasses. Saved as state.glass = { cover }.
import { motion, useReducedMotion } from "motion/react";
import { BIG_COVERS, claimBig, inr } from "./collegeW06Math";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { Out, Pick } from "./cc6Kit";

const SIZE = { 300000: [84, 92], 500000: [104, 112], 1000000: [132, 128] }; // width, height
const FLOOR = 158;

export default function Cc6BigBill({ step, steps, state = {}, onState }) {
  const at = stepAt(step, 2);
  const reduce = useReducedMotion();
  const save = saver(onState, "glass");
  const cover = at === 2 ? state.glass?.cover || 300000 : 300000;
  const r = claimBig(cover);
  const open = at === 2 || (at === 1 && state.guesses?.[steps?.[1]?.step_id] !== undefined);
  const [w, h] = SIZE[cover];
  const x = 92 - w / 2;
  const level = open ? (r.insurer / cover) * (h - 6) : 0;
  const spill = open && r.overLimit > 0;
  const shape = `M${x} ${FLOOR - h} L${x + 9} ${FLOOR} H${x + w - 9} L${x + w} ${FLOOR - h} Z`;
  const t = reduce ? NONE : SOFT;
  const price = BIG_COVERS.find((c) => c.cover === cover).price;
  return (
    <div className="wf-figure">
      {at === 2 && <Pick label="Size of cover" value={cover} onPick={(c) => save({ cover: c })} options={BIG_COVERS.map((c) => ({ id: c.cover, label: `${inr(c.cover)} cover` }))} />}
      <svg viewBox="0 0 310 184" className="cc6-svg" role="img" aria-label={open ? `A glass holding ${inr(r.insurer)}. ${inr(r.patient)} is left for Arjun` : "A bill of 3,60,000 rupees beside a glass that holds 3,00,000"}>
        <rect width="310" height="184" rx="12" fill="#efeaff" /><rect y={FLOOR} width="310" height="26" fill="#c9b8f5" />
        <defs><clipPath id="cc6-glass"><path d={shape} /></clipPath></defs>
        <path d={shape} fill="#fff" opacity=".7" />
        <g clipPath="url(#cc6-glass)">
          <motion.rect x="10" width="170" height="150" fill="#10b981" initial={false} animate={{ y: FLOOR - level }} transition={t} />
          {!reduce && open && <motion.path d="M-20 0 q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 V9 H-20 Z" fill="#34d399" initial={false} animate={{ y: FLOOR - level, x: [0, -48] }} transition={{ y: SOFT, x: { repeat: Infinity, duration: 3, ease: "linear" } }} />}
        </g>
        <path d={shape} fill="none" stroke="#2d007f" strokeWidth="3.5" strokeLinejoin="round" />
        <text x="92" y={FLOOR - h - 9} textAnchor="middle" className="cc6-t">holds {inr(cover)}</text>
        {open && <text x="92" y={FLOOR - 24} textAnchor="middle" className="cc6-t is-white">{inr(r.insurer)}</text>}
        {spill && <motion.g key={cover} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : 0.7 }}>
          <motion.path d={`M${x + w - 2} ${FLOOR - h + 2} Q${x + w + 26} ${FLOOR - h + 2} ${x + w + 30} ${FLOOR}`} stroke="#ef4444" strokeWidth="11" fill="none" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.6, delay: 0.7 }} />
          <motion.ellipse cx="206" cy={FLOOR + 9} ry="10" fill="#ef4444" initial={reduce ? false : { rx: 0 }} animate={{ rx: 66 }} transition={reduce ? NONE : { ...SPRING, delay: 1.1 }} />
          <motion.text x="246" y="108" textAnchor="middle" className="cc6-t is-spill" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 1.2 }}>{inr(r.overLimit)}</motion.text><text x="246" y="127" textAnchor="middle" className="cc6-t">over, so it's his</text>
        </motion.g>}
        {open && !spill && <text x="234" y="96" textAnchor="middle" className="cc6-t is-good">It all fits</text>}
        {!open && <motion.g initial={reduce ? false : { y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={t}>
          <path d="M178 40 h108 v98 l-12 -8 -12 8 -12 -8 -12 8 -12 -8 -12 8 -12 -8 -12 8 -12 -8 Z" fill="#fff" stroke="#b9a9e6" strokeWidth="2" /><path d="M192 104 h80 M192 114 h54" stroke="#ddd3f6" strokeWidth="4" /><text x="232" y="66" textAnchor="middle" className="cc6-t">Hospital bill</text><text x="232" y="90" textAnchor="middle" className="cc6-t is-big">₹3,60,000</text></motion.g>}
      </svg>
      {open && <div className="cc6-wallets"><div className="is-green"><small>Insurer pays</small><strong><Num value={r.insurer} format={inr} /></strong></div><div className="is-red"><small>Arjun pays</small><strong><Num value={r.patient} format={inr} /></strong></div></div>}
      {at === 2 && <div className="cc6-stat"><span>Price of this cover</span><strong><Num value={price} format={(v) => `${inr(v)}* a year`} /></strong></div>}
      <Out>{open ? (spill ? "₹3,60,000 minus ₹3,00,000 is ₹60,000." : cover === 500000 ? "He pays nothing on this bill. The bigger glass costs ₹1,700 more a year." : "Same result for this bill, at a higher price. It would matter only for a bill above ₹5,00,000.") : at === 0 ? "This bill won't all fit in the glass." : "Make your guess first. Then the bill pours in."}</Out>
    </div>
  );
}
