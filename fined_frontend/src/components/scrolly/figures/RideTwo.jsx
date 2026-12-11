// WinterArc Day 15 v2 Chapter 3 — "Steady or rollercoaster", drawn and
// animated with motion.
//   3.1 after the guess, X's and Y's paths draw themselves over five years
//       and both land near the same end;
//   3.2 a year-2 exit line; reorder X's same five years and its path morphs,
//       the year-2 dots slide to their new values;
//   3.3 a ₹1,000 pillar falls 30%, then a recovery slider lifts it: +30%
//       still leaves a gap, about +43% gets back.
// Saved as state.ride = {rode, reorder, rec}. Paths made up*.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiPlayFill, PiShuffleFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr } from "./winterarcDays815Math";

const pathOf = (start, rets) => rets.reduce((a, r) => [...a, a[a.length - 1] * (1 + r / 100)], [start]);

const W = 300;
const H = 130;
const LO = 800;
const HI = 2000;
const px = (i) => 30 + (i / 5) * W;
const py = (v) => 10 + H - ((v - LO) / (HI - LO)) * H;
const d = (vals) => vals.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(" ");

function Chart({ c, rode, runKey, reorder, cut }) {
  const reduce = useReducedMotion();
  const xs = pathOf(c.start, reorder ? c.xReorder : c.x);
  const ys = pathOf(c.start, c.y);
  return (
    <svg viewBox="0 0 360 170" className="wk15v-svg" role="img" aria-label="Two made-up fund paths over five years">
      <line x1="30" x2={30 + W} y1={py(c.start)} y2={py(c.start)} className="wk15v-zero" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <text key={i} x={px(i)} y="166" textAnchor="middle" className="wk15v-cat">
          Y{i}
        </text>
      ))}
      {cut && <line x1={px(c.cut)} x2={px(c.cut)} y1="6" y2={H + 14} className="wk15v-cut" />}
      {rode &&
        [
          { k: "y", vals: ys, delay: 0 },
          { k: "x", vals: xs, delay: 0.3 },
        ].map((l) => (
          <motion.path
            key={`${l.k}-${runKey}`}
            className={`wk15v-path is-${l.k}`}
            initial={reduce || !runKey ? false : { pathLength: 0 }}
            animate={{ pathLength: 1, d: d(l.vals) }}
            transition={reduce ? NONE : { pathLength: { duration: 1.6, delay: l.delay }, d: SOFT }}
          />
        ))}
      {rode && (
        <>
          <text x={px(5) + 6} y={py(xs[5]) - 4} className="wk15v-end is-x">X</text>
          <text x={px(5) + 6} y={py(ys[5]) + 12} className="wk15v-end is-y">Y</text>
        </>
      )}
      {cut &&
        [
          { k: "x", v: xs[c.cut] },
          { k: "y", v: ys[c.cut] },
        ].map((p) => (
          <motion.circle key={p.k} r="6" cx={px(c.cut)} className={`wk15v-dot is-${p.k}`} initial={false} animate={{ cy: py(p.v) }} transition={reduce ? NONE : SPRING} />
        ))}
    </svg>
  );
}

function Climb({ c, rec }) {
  const reduce = useReducedMotion();
  const after = c.start * (1 - c.fall / 100);
  const now = after * (1 + rec / 100);
  const scale = 110 / 1100;
  return (
    <svg viewBox="0 0 360 150" className="wk15v-svg" role="img" aria-label="A ₹1,000 pillar that falls 30% and climbs back">
      <line x1="20" x2="340" y1="130" y2="130" className="wk15v-zero" />
      <line x1="20" x2="340" y1={130 - c.start * scale} y2={130 - c.start * scale} className="wk15v-cut" />
      <text x="336" y={126 - c.start * scale} textAnchor="end" className="wk15v-cat">₹1,000 start</text>
      {[
        { x: 50, v: c.start, k: "start", label: "Start" },
        { x: 150, v: after, k: "fall", label: `−${c.fall}%` },
        { x: 250, v: now, k: now >= c.start - 0.5 ? "back" : "climb", label: `+${rec}%` },
      ].map((b, i) => (
        <g key={b.k + i}>
          <motion.rect
            x={b.x}
            width="56"
            rx="6"
            className={`wk15v-pillar is-${b.k}`}
            initial={reduce || i === 2 ? false : { height: 0, y: 130 }}
            animate={{ height: b.v * scale, y: 130 - b.v * scale }}
            transition={reduce ? NONE : i === 2 ? SPRING : { ...SOFT, delay: i * 0.3 }}
          />
          <text x={b.x + 28} y="145" textAnchor="middle" className="wk15v-name">{b.label}</text>
        </g>
      ))}
    </svg>
  );
}

export default function RideTwo({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.ride || {};
  const save = saver(onState, "ride");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
  const rode = at > 0 || runKey > 0 || !!s.rode;
  const xs = pathOf(c.start, s.reorder ? c.xReorder : c.x);
  const ys = pathOf(c.start, c.y);
  const rec = s.rec ?? 0;
  const now = c.start * (1 - c.fall / 100) * (1 + rec / 100);
  const back = now >= c.start - 0.5;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at < 2 && (
        <div className="wk10v-stage wk15v-stage">
          <Chart c={c} rode={rode} runKey={runKey} reorder={at === 1 && !!s.reorder} cut={at === 1} />
        </div>
      )}
      {at === 0 && (
        <>
          <motion.button
            type="button"
            className="wf-act"
            whileTap={{ scale: 0.97 }}
            disabled={!guessed}
            onClick={() => {
              setRunKey((k) => k + 1);
              save({ rode: true });
            }}
          >
            <PiPlayFill aria-hidden="true" /> {runKey > 0 || s.rode ? c.texts.again : c.texts.ride}
          </motion.button>
          <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : runKey > 0 || s.rode ? c.texts.same : ""}</p>
        </>
      )}
      {at === 1 && (
        <>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={() => save({ reorder: !s.reorder })}>
            <PiShuffleFill aria-hidden="true" /> {s.reorder ? c.texts.original : c.texts.order}
          </motion.button>
          <p className="wf-out" aria-live="polite">{fill(c.texts.at2, { x: inr(xs[c.cut]), y: inr(ys[c.cut]) })}</p>
          {s.reorder && <p className="wf-out">{c.texts.cut}</p>}
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk15v-stage">
            <Climb c={c} rec={rec} />
          </div>
          <label className="wk13v-slider">
            {c.texts.slide}: +{rec}%
            <input type="range" min={0} max={60} step={1} value={rec} onChange={(e) => save({ rec: Number(e.target.value) })} />
          </label>
          <motion.p key={back ? "back" : "short"} className="wf-out" aria-live="polite" initial={reduce ? false : { scale: 0.96 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
            {back ? c.texts.back : c.texts.short}
            {!back && <Num value={c.start - now} format={(v) => ` ${inr(v)}.`} />}
          </motion.p>
          <p className="wf-foot">{c.texts.foot}</p>
        </>
      )}
    </div>
  );
}
