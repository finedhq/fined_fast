// WinterArc Day 18 v2 Chapter 1 — "Profit per share" as a pie of profit cut
// into share wedges (each wedge = 5 lakh shares), drawn and animated with
// motion.
//   1.1 "Slice the profit": 25 cut lines draw themselves from the centre,
//       then one wedge lifts out with "₹2.40 a share";
//   1.2 "New shares": the pie re-cuts into 30 thinner wedges and the lifted
//       wedge shrinks to ₹2;
//   1.3 Kulhad's 25 thin wedges beside Chai Tapri's 2 fat ones; after the
//       reader's guess Tapri's wedge lifts out with ₹25.
// Saved as state.eps = {sliced, diluted}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiKnifeFill, PiPlusCircleFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { eps, inrBig } from "./winterarcDays1630Math";

const rad = (deg) => (deg * Math.PI) / 180;
const pt = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

function wedgePath(cx, cy, r, a0, a1) {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
}

function Pie({ cx, cy, r, n, sliced, runKey, tag, name, total }) {
  const reduce = useReducedMotion();
  const step = 360 / n;
  const a0 = -90;
  const mid = a0 + step / 2;
  const [dx, dy] = [Math.cos(rad(mid)) * 16, Math.sin(rad(mid)) * 16];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 3} className="wk18-plate" />
      <path d={sliced ? wedgePath(cx, cy, r, a0 + step, a0 + 360) : `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`} className="wk18-pie" />
      {!sliced && <path d={wedgePath(cx, cy, r, a0, a0 + step)} className="wk18-pie" />}
      {sliced &&
        Array.from({ length: n }, (_, k) => {
          const [x, y] = pt(cx, cy, r, a0 + k * step);
          return (
            <motion.line
              key={`${runKey}-${n}-${k}`}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              className="wk18-cut"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={reduce ? NONE : { duration: 0.25, delay: k * 0.025 }}
            />
          );
        })}
      {sliced && (
        <motion.path
          key={`lift-${runKey}-${n}`}
          d={wedgePath(cx, cy, r, a0, a0 + step)}
          className="wk18-wedge"
          initial={reduce ? false : { x: 0, y: 0 }}
          animate={{ x: dx, y: dy }}
          transition={reduce ? NONE : { ...SPRING, delay: Math.min(0.8, n * 0.025) + 0.1 }}
        />
      )}
      <text x={cx} y={cy + r + 20} textAnchor="middle" className="wk16-col-l">
        {name} · {total}
      </text>
      <AnimatePresence>
        {sliced && tag && (
          <motion.g
            key={`tag-${runKey}-${n}`}
            initial={reduce ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={reduce ? NONE : { ...SPRING, delay: Math.min(0.8, n * 0.025) + 0.4 }}
            style={{ transformOrigin: `${cx + 20}px ${cy - r - 14}px` }}
          >
            <rect x={cx + 6} y={cy - r - 26} width="96" height="22" rx="11" className="wk16-tag" />
            <text x={cx + 54} y={cy - r - 11} textAnchor="middle" className="wk18-tag-t">{tag}</text>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

export default function EpsPie({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.eps || {};
  const save = saver(onState, "eps");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const k = eps(c.profit, c.shares);
  const kNew = eps(c.profit, c.shares + c.newShares);
  const t = eps(c.rival.profit, c.rival.shares);
  const fmt = (v) => `₹${v.toFixed(2).replace(/\.00$/, "")}`;

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk18-stage">
          <svg viewBox="0 0 340 230" className="wk17-svg" role="img" aria-label={s.sliced ? `Profit cut into 25 wedges; ${fmt(k)} a share` : "Kulhad's ₹3 crore profit as a whole pie"}>
            <Pie cx={170} cy={118} r={82} n={c.shares / c.wedge} sliced={!!s.sliced} runKey={runKey} tag={`${fmt(k)} a share`} name={c.name} total={`${inrBig(c.profit)} profit`} />
          </svg>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setRunKey((x) => x + 1);
            save({ sliced: true });
          }}
        >
          <PiKnifeFill aria-hidden="true" /> {s.sliced ? c.texts.again : c.texts.slice}
        </motion.button>
        {s.sliced && <p className="wf-out" aria-live="polite">{c.texts.sliced}</p>}
      </div>
    );
  }

  if (at === 1) {
    const n = (c.shares + (s.diluted ? c.newShares : 0)) / c.wedge;
    const v = s.diluted ? kNew : k;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk18-stage">
          <svg viewBox="0 0 340 230" className="wk17-svg" role="img" aria-label={`${n} wedges; ${fmt(v)} a share`}>
            <Pie cx={170} cy={118} r={82} n={n} sliced runKey={s.diluted ? 1 : 0} tag={`${fmt(v)} a share`} name={c.name} total={`${((n * c.wedge) / 1e7).toLocaleString("en-IN")} crore shares`} />
          </svg>
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Shares</small>
            <strong><Num value={(n * c.wedge) / 1e7} format={(x) => `${x.toFixed(2).replace(/0$/, "")} crore`} /></strong>
          </div>
          <div className={`wk10v-stat${s.diluted ? " is-bank" : " is-profit"}`}>
            <small>Profit per share</small>
            <strong><Num value={v} format={fmt} /></strong>
          </div>
        </div>
        <motion.button type="button" className={`wf-act${s.diluted ? " is-alt" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ diluted: !s.diluted })}>
          <PiPlusCircleFill aria-hidden="true" /> {s.diluted ? c.texts.undo : c.texts.issue}
        </motion.button>
        <p className={`wf-out${s.diluted ? " is-warn" : ""}`} aria-live="polite">{s.diluted ? c.texts.diluted : c.texts.before}</p>
      </div>
    );
  }

  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk18-stage">
        <svg viewBox="0 0 340 230" className="wk17-svg" role="img" aria-label={guessed ? `Kulhad ${fmt(k)} a share; Tapri ${fmt(t)} a share` : "Two pies; Tapri's slice hidden"}>
          <Pie cx={88} cy={112} r={62} n={c.shares / c.wedge} sliced runKey={0} tag={`${fmt(k)} a share`} name={c.name} total="1.25 crore shares" />
          <Pie cx={256} cy={112} r={62} n={c.rival.shares / c.wedge} sliced={guessed} runKey={guessed ? 1 : 0} tag={`${fmt(t)} a share`} name={c.rival.name} total="10 lakh shares" />
          {!guessed && (
            <motion.text x="256" y="120" textAnchor="middle" className="wk10v-q" animate={reduce ? {} : { scale: [1, 1.15, 1] }} transition={reduce ? NONE : { repeat: Infinity, duration: 1.6 }}>
              ?
            </motion.text>
          )}
        </svg>
      </div>
      <p className="wf-out" aria-live="polite">{guessed ? c.texts.rival : c.texts.guess_first}</p>
    </div>
  );
}
