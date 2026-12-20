// WinterArc Day 20 v2 Chapter 1 — "Panic", drawn and animated with motion.
//   1.1 a phone with a group chat: panicky messages pop in one by one while
//       the Kulhad ticker drops ₹60 → ₹45 and turns red; after the reader's
//       guess, Arjun's own reply bubble slides in (sell / check / buy more);
//   1.2 "Fast-forward a month": two little lines draw themselves, "Sold at
//       ₹45" flat at ₹4,500 and "Held" climbing to ₹5,800;
//   1.3 a balance scale: "Lose ₹1,000" drops a heavy red weight, "Win ₹1,000"
//       a light green one; the beam settles tilted toward the loss.
// Saved as state.chat = {ff, lose, win}. All prices made up*.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { PiFastForwardFill, PiTrendDownBold } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { holding, inr } from "./winterarcDays1630Math";

function Phone({ c, shown, reply }) {
  const reduce = useReducedMotion();
  const price = shown >= c.messages.length ? c.low : c.bought - ((c.bought - c.low) * shown) / c.messages.length;
  return (
    <div className="wk20-phone">
      <div className="wk20-phone-top">
        <strong>Money talk*</strong>
        <motion.span className={`wk20-ticker${shown ? " is-down" : ""}`} animate={shown && !reduce ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={{ duration: 0.4 }} key={shown}>
          KULHAD <Num value={price} format={(v) => `₹${Math.round(v)}`} /> {shown > 0 && <PiTrendDownBold aria-hidden="true" />}
        </motion.span>
      </div>
      <div className="wk20-msgs" aria-live="polite">
        <AnimatePresence>
          {c.messages.slice(0, shown).map((m, i) => (
            <motion.div key={i} className="wk20-msg" initial={reduce ? false : { opacity: 0, y: 14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={reduce ? NONE : SPRING}>
              <small>{m.who}</small>
              {m.text}
            </motion.div>
          ))}
          {reply && (
            <motion.div key="reply" className="wk20-msg is-me" initial={reduce ? false : { opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SPRING}>
              <small>Arjun</small>
              {reply}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Paths({ c, runKey, done }) {
  const reduce = useReducedMotion();
  const held = holding(c.shares, c.month);
  const W = 260;
  const X0 = 50;
  const y = (v) => 150 - ((v - 4000) / 2500) * 120;
  const x = (i) => X0 + (i / (c.month.length - 1)) * W;
  const heldPath = held.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const soldPath = `M${x(0)} ${y(4500)} L${x(c.month.length - 1)} ${y(4500)}`;
  return (
    <svg viewBox="0 0 340 180" className="wk17-svg" role="img" aria-label={done ? "Held: ₹5,800 after a month. Sold: ₹4,500." : "Two paths, not played yet"}>
      <line x1={X0} x2={X0 + W} y1={y(6000)} y2={y(6000)} className="wk20-ref" />
      <text x={X0 - 6} y={y(6000) + 4} textAnchor="end" className="wk18-tick-t">₹6,000</text>
      <text x={X0 - 6} y={y(4500) + 4} textAnchor="end" className="wk18-tick-t">₹4,500</text>
      {(runKey > 0 || done) && (
        <>
          <motion.path key={`s${runKey}`} d={soldPath} className="wk20-line is-sold" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.6, ease: "linear" }} />
          <motion.path key={`h${runKey}`} d={heldPath} className="wk20-line is-held" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.6, ease: "linear" }} />
        </>
      )}
      {done && (
        <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 0.2 }}>
          <text x={x(c.month.length - 1) + 4} y={y(held.at(-1)) - 8} textAnchor="end" className="wk20-end is-held">Held {inr(held.at(-1))}</text>
          <text x={x(c.month.length - 1) + 4} y={y(4500) + 16} textAnchor="end" className="wk20-end is-sold">Sold {inr(4500)}</text>
        </motion.g>
      )}
      <text x={X0} y="172" className="wk18-tick-t">Rumour day</text>
      <text x={X0 + W} y="172" textAnchor="end" className="wk18-tick-t">A month later</text>
    </svg>
  );
}

function LossScale({ lose, win }) {
  const reduce = useReducedMotion();
  const angle = useSpring(0, { stiffness: 50, damping: 7 });
  const target = Math.max(-14, Math.min(14, (lose ? 2 : 0) * 7 - (win ? 1 : 0) * 7));
  useEffect(() => {
    if (reduce) angle.jump(target);
    else angle.set(target);
  }, [target, reduce, angle]);
  const L = 110;
  const r = (a) => (a * Math.PI) / 180;
  const lx = useTransform(angle, (a) => 170 - L * Math.cos(r(a)));
  const ly = useTransform(angle, (a) => 50 + L * Math.sin(r(a)));
  const rx = useTransform(angle, (a) => 170 + L * Math.cos(r(a)));
  const ry = useTransform(angle, (a) => 50 - L * Math.sin(r(a)));
  return (
    <svg viewBox="0 0 340 210" className="wk17-svg" role="img" aria-label={`Scale: ${lose ? "a loss" : "no loss"} on the left, ${win ? "a win" : "no win"} on the right`}>
      <rect x="163" y="50" width="14" height="150" rx="4" className="wk10v-post" />
      <rect x="120" y="196" width="100" height="10" rx="5" className="wk10v-post" />
      <motion.line x1={lx} y1={ly} x2={rx} y2={ry} className="wk10v-beam" />
      <circle cx="170" cy="50" r="8" className="wk10v-pivot" />
      {[
        { x: lx, y: ly, on: lose, cls: "is-loss", label: "−₹1,000", size: 44, name: "Loss" },
        { x: rx, y: ry, on: win, cls: "is-win", label: "+₹1,000", size: 30, name: "Win" },
      ].map((p) => (
        <motion.g key={p.cls} style={{ x: p.x, y: p.y }}>
          <line x1="0" y1="0" x2="-34" y2="70" className="wk10v-string" />
          <line x1="0" y1="0" x2="34" y2="70" className="wk10v-string" />
          <AnimatePresence>
            {p.on && (
              <motion.g key="w" initial={reduce ? false : { y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
                <path d={`M${-p.size / 2} 70 L${-p.size / 2 + 6} ${70 - p.size} L${p.size / 2 - 6} ${70 - p.size} L${p.size / 2} 70 Z`} className={`wk20-weight ${p.cls}`} />
                <text y={70 - p.size / 2 + 4} textAnchor="middle" className="wk20-weight-t">{p.label}</text>
              </motion.g>
            )}
          </AnimatePresence>
          <path d="M-42 70 Q0 88 42 70 Z" className="wk10v-pan" />
          <text y="104" textAnchor="middle" className="wk16-col-l">{p.name}</text>
        </motion.g>
      ))}
    </svg>
  );
}

export default function GroupChat({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.chat || {};
  const save = saver(onState, "chat");
  const [chatKey] = useState(1);
  const [ffKey, setFfKey] = useState(0);
  const shown = useTicker(c.messages.length, 700, at === 0 ? chatKey : 0, false);
  const p = useTicker(1, 1700, ffKey, !!s.ff);

  if (at === 0) {
    const g = state.guesses?.[steps?.[0]?.step_id];
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk20-stage">
          <Phone c={c} shown={shown} reply={g ? c.replies[g] : null} />
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Paid</small>
            <strong>{inr(c.shares * c.bought)}</strong>
          </div>
          <div className="wk10v-stat is-bank">
            <small>Worth now</small>
            <strong><Num value={shown >= c.messages.length ? c.shares * c.low : c.shares * c.bought} format={(v) => inr(Math.round(v))} /></strong>
          </div>
        </div>
        <p className="wf-out">{g ? (g === "check" ? "Good first move." : "Hold on. He doesn't know yet if it's true.") : c.texts.guess_first}</p>
      </div>
    );
  }

  if (at === 1) {
    const done = (ffKey > 0 && p >= 1) || (!!s.ff && !ffKey);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk20-stage">
          <Paths c={c} runKey={ffKey} done={done} />
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={ffKey > 0 && p < 1}
          onClick={() => {
            setFfKey((k) => k + 1);
            save({ ff: true });
          }}
        >
          <PiFastForwardFill aria-hidden="true" /> {s.ff ? c.texts.again : c.texts.ff}
        </motion.button>
        {done && <p className="wf-out" aria-live="polite">{c.texts.ff_out}</p>}
      </div>
    );
  }

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk20-stage">
        <LossScale lose={!!s.lose} win={!!s.win} />
      </div>
      <div className="wf-act-row">
        <motion.button type="button" className={`wf-act${s.lose ? " is-alt" : " wf-act--ghost"}`} whileTap={{ scale: 0.97 }} onClick={() => save({ lose: !s.lose })}>
          {c.texts.lose}
        </motion.button>
        <motion.button type="button" className={`wf-act${s.win ? " is-on" : " wf-act--ghost"}`} whileTap={{ scale: 0.97 }} onClick={() => save({ win: !s.win })}>
          {c.texts.win}
        </motion.button>
      </div>
      <p className="wf-out" aria-live="polite">{s.lose && s.win ? c.texts.scale_out : c.texts.scale_pick}</p>
    </div>
  );
}
