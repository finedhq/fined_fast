// WinterArc Day 17 v2 Chapter 3 — "Profit isn't cash" as a water tank,
// drawn and animated with motion.
//   3.1 Kulhad's cash tank with three pipes (shops in, loans in, outlets
//       out); "Play the year" runs each pipe in turn: the pipe's dashes
//       flow, the water springs up or down, ₹6 → ₹11 → ₹16 → ₹8 crore;
//   3.2 a "Profit ₹3 crore" badge stays put while the Late payment switch
//       shrinks the shops pipe and the tank ends at ₹4 crore instead of ₹8;
//   3.3 two small tanks behind "?" until the reader guesses; then A fills
//       from customers while B drains and leans on a red loan pipe.
// Saved as state.cash = {played, late}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiPlayFill, PiStorefrontFill, PiWarningFill, PiHammerFill, PiCheckCircleFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { tankEnd } from "./winterarcDays1630Math";

const MAX = 16;
const ICONS = { ops: PiStorefrontFill, fin: PiBankFill, invest: PiHammerFill };
const PIPES = {
  ops: { d: "M58 60 L118 60 L118 78", icon: [36, 44], label: [52, 96] },
  fin: { d: "M282 60 L222 60 L222 78", icon: [296, 44], label: [290, 96] },
  invest: { d: "M222 186 L222 200 L282 200", icon: [296, 184], label: [290, 228] },
};

function Tank({ level, flowing, pipes, late }) {
  const reduce = useReducedMotion();
  const top = 80;
  const bot = 196;
  const h = (Math.max(0, level) / MAX) * (bot - top);
  return (
    <svg viewBox="0 0 340 236" className="wk17-svg" role="img" aria-label={`Cash in the tank: ₹${level} crore`}>
      <rect x="110" y={top} width="120" height={bot - top} rx="10" className="wk17-tank" />
      <motion.rect x="114" width="112" rx="6" className="wk17-water" initial={false} animate={{ height: h, y: bot - h - 2 }} transition={reduce ? NONE : SOFT} />
      <text x="170" y={top + 24} textAnchor="middle" className="wk17-tank-t">₹{level} crore</text>
      {pipes.map((p) => {
        const geo = PIPES[p.id];
        const Icon = ICONS[p.id];
        const on = flowing === p.id;
        const amt = p.id === "ops" && late ? p.amount - late : p.amount;
        return (
          <g key={p.id}>
            <path d={geo.d} className="wk17-pipe" />
            <motion.path
              d={geo.d}
              className={`wk17-flow${amt < 0 ? " is-out" : ""}${p.id === "ops" && late ? " is-thin" : ""}`}
              initial={false}
              animate={on && !reduce ? { strokeDashoffset: amt < 0 ? [0, 24] : [24, 0], opacity: 1 } : { opacity: on ? 1 : 0 }}
              transition={on && !reduce ? { repeat: Infinity, duration: 0.5, ease: "linear" } : NONE}
            />
            <motion.g
              initial={false}
              animate={on && !reduce ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={reduce ? NONE : { duration: 0.5 }}
              style={{ transformOrigin: `${geo.icon[0]}px ${geo.icon[1] + 12}px` }}
            >
              <g transform={`translate(${geo.icon[0] - 12} ${geo.icon[1]})`} className={`wk17-pipe-icon is-${p.id}`}>
                <Icon size={24} />
              </g>
            </motion.g>
            <text x={geo.label[0]} y={geo.label[1] - 12} textAnchor="middle" className="wk16-col-l">{p.label}</text>
            <text x={geo.label[0]} y={geo.label[1]} textAnchor="middle" className={`wk17-amt${amt < 0 ? " is-out" : ""}`}>
              {amt < 0 ? "−" : "+"}₹{Math.abs(amt)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function MiniTank({ co, shown, delay }) {
  const reduce = useReducedMotion();
  const end = 4 + co.ops + co.fin;
  const h = (Math.max(0, end) / 10) * 90;
  const bad = co.ops < 0;
  return (
    <div className={`wk17-mini${shown ? (bad ? " is-bad" : " is-good") : ""}`}>
      <strong>{co.label}</strong>
      <span className="wk17-badge">Profit ₹{co.profit} crore</span>
      <svg viewBox="0 0 120 120" role="img" aria-label={shown ? `${co.label}: cash from customers ₹${co.ops} crore, borrowed ₹${co.fin} crore` : `${co.label}: hidden`}>
        <rect x="20" y="14" width="80" height="96" rx="8" className="wk17-tank" />
        {shown ? (
          <>
            <motion.rect x="24" width="72" rx="5" className="wk17-water" initial={reduce ? false : { height: 36, y: 72 }} animate={{ height: h, y: 106 - h }} transition={reduce ? NONE : { ...SOFT, delay }} />
            {co.fin > 0 && (
              <motion.path d="M118 30 L100 30" className="wk17-flow is-loan" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { delay: delay + 0.4 }} />
            )}
          </>
        ) : (
          <motion.text x="60" y="72" textAnchor="middle" className="wk10v-q" animate={reduce ? {} : { scale: [1, 1.15, 1] }} transition={reduce ? NONE : { repeat: Infinity, duration: 1.6 }}>
            ?
          </motion.text>
        )}
      </svg>
      <AnimatePresence>
        {shown && (
          <motion.small initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: delay + 0.5 }}>
            {bad ? <PiWarningFill aria-hidden="true" /> : <PiCheckCircleFill aria-hidden="true" />} From customers {co.ops < 0 ? "−" : "+"}₹{Math.abs(co.ops)}
            {co.fin > 0 ? `, borrowed +₹${co.fin}` : ""}
          </motion.small>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CashTank({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.cash || {};
  const save = saver(onState, "cash");
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(c.pipes.length, 900, runKey, !!s.played);

  if (at === 0) {
    const n = runKey ? p : s.played ? c.pipes.length : 0;
    const level = tankEnd(c.start, c.pipes.slice(0, n).map((x) => x.amount));
    const flowing = runKey && p < c.pipes.length ? c.pipes[p]?.id : null;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk17-stage is-water">
          <Tank level={level} flowing={flowing} pipes={c.pipes} />
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < c.pipes.length}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
        {n === c.pipes.length && <p className="wf-out" aria-live="polite">{c.texts.played}</p>}
      </div>
    );
  }

  if (at === 1) {
    const flows = c.pipes.map((x) => (x.id === "ops" && s.late ? x.amount - c.late : x.amount));
    const level = tankEnd(c.start, flows);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk17-stage is-water">
          <Tank level={level} flowing={s.late ? "ops" : null} pipes={c.pipes} late={s.late ? c.late : 0} />
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat is-profit">
            <small>{c.texts.profit} (P&amp;L)</small>
            <strong>₹{c.profit} crore</strong>
          </div>
          <div className={`wk10v-stat${s.late ? " is-bank" : ""}`}>
            <small>Cash at year end</small>
            <strong><Num value={level} format={(v) => `₹${Math.round(v)} crore`} /></strong>
          </div>
        </div>
        <div className="wf-seg" role="group" aria-label="When the office pays">
          {[
            { id: false, label: c.texts.on_time },
            { id: true, label: c.texts.late },
          ].map((o) => (
            <motion.button key={String(o.id)} type="button" whileTap={{ scale: 0.97 }} className={`wf-seg-btn${!!s.late === o.id ? " is-on" : ""}`} aria-pressed={!!s.late === o.id} onClick={() => save({ late: o.id })}>
              {o.label}
            </motion.button>
          ))}
        </div>
        <p className={`wf-out${s.late ? " is-warn" : ""}`} aria-live="polite">{s.late ? c.texts.late_out : c.texts.on_out}</p>
      </div>
    );
  }

  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk17-stage is-water">
        <div className="wk17-pair">
          {c.pair.map((co, i) => (
            <MiniTank key={co.id} co={co} shown={guessed} delay={i * 0.3} />
          ))}
        </div>
      </div>
      <p className={`wf-out${guessed ? " is-warn" : ""}`} aria-live="polite">{guessed ? `${c.texts.reveal_a} ${c.texts.reveal_b}` : c.texts.guess_first}</p>
    </div>
  );
}
