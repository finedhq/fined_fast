// WinterArc Day 12 v2 Chapter 1 — "The monthly habit", drawn and animated
// with motion. One chart: the made-up NAV line draws itself month by month
// while a ₹ coin drops into each month and that month's units bar springs up
// (taller when the NAV is low).
//   1.1 "Play the year": the falling-then-rising year;
//   1.2 after the guess, "Play both": paused months turn into dashed ghosts,
//       and two cards count up to ₹14,271 vs ₹8,728 + ₹4,000;
//   1.3 "Play both": a single big coin drops in January (lump sum) beside
//       the monthly coins, ₹13,200 vs ₹14,271;
//   1.4 after the guess, the same on a rising year, ₹18,600 vs ₹14,865.
// Saved as state.sip = {played, both, lump, rise}. All numbers made up.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiPlayFill } from "react-icons/pi";
import { Coin, Num } from "./waArt";
import { NONE, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr, lumpRun, sipRun } from "./winterarcDays815Math";

const W = 320;
const PAD = { l: 26, r: 10 };
const LINE = { top: 22, bottom: 92 };
const BARS = { top: 110, bottom: 178 };

function Chart({ c, navs, shown, skip = [], lump = false, runKey }) {
  const reduce = useReducedMotion();
  const lo = Math.min(...navs) - 10;
  const hi = Math.max(...navs) + 10;
  const step = (W - PAD.l - PAD.r) / navs.length;
  const x = (k) => PAD.l + step * (k + 0.5);
  const y = (v) => LINE.bottom - ((v - lo) / (hi - lo)) * (LINE.bottom - LINE.top);
  const maxUnits = c.amount / Math.min(...c.navs, ...navs);
  const bh = (n) => ((c.amount / n) / maxUnits) * (BARS.bottom - BARS.top);
  const pts = navs.slice(0, Math.max(shown, 1)).map((v, k) => `${x(k)},${y(v)}`).join(" ");
  return (
    <svg className="wk12v-svg" viewBox={`0 0 ${W} 196`} role="img" aria-label={`NAV path over 12 months, from ₹${navs[0]} to ₹${navs[navs.length - 1]}, with the units each ₹1,000 bought`}>
      <text x="4" y={LINE.top + 4} className="wk12v-axis">₹{hi - 10}</text>
      <text x="4" y={LINE.bottom} className="wk12v-axis">₹{lo + 10}</text>
      <line x1={PAD.l} x2={W - PAD.r} y1={BARS.bottom} y2={BARS.bottom} className="wk12v-base" />
      {shown > 1 && <polyline points={pts} className="wk12v-line" />}
      {navs.slice(0, shown).map((v, k) => (
        <motion.circle key={`d-${runKey}-${k}`} cx={x(k)} cy={y(v)} r="3.5" className="wk12v-dot" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING} />
      ))}
      {navs.map((v, k) => {
        const on = k < shown;
        const skipped = skip.includes(k);
        const h = bh(v);
        return (
          <g key={`b-${k}`}>
            <motion.rect
              x={x(k) - step * 0.32}
              width={step * 0.64}
              rx="3"
              className={`wk12v-bar${skipped ? " is-skip" : ""}${v === Math.min(...navs) ? " is-low" : ""}`}
              initial={false}
              animate={{ y: on ? BARS.bottom - h : BARS.bottom, height: on ? h : 0 }}
              transition={reduce ? NONE : SPRING}
            />
            {on && !skipped && !reduce && runKey > 0 && (
              <motion.g key={`c-${runKey}-${k}`} initial={{ x: x(k), y: 0, opacity: 1 }} animate={{ y: BARS.bottom - h - 8, opacity: [1, 1, 0] }} transition={{ duration: 0.45, ease: "easeIn" }}>
                <Coin r={5} />
              </motion.g>
            )}
            <text x={x(k)} y="192" textAnchor="middle" className="wk12v-month">
              {c.months[k][0]}
            </text>
          </g>
        );
      })}
      {lump && (
        <motion.g key={`l-${runKey}`} initial={reduce ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
          <g transform={`translate(${x(0)} ${y(navs[0]) - 14})`}>
            <Coin r={11} label="12k" />
          </g>
        </motion.g>
      )}
    </svg>
  );
}

function Duel({ a, b }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk12v-duel" aria-live="polite">
      {[a, b].map((r, i) => (
        <motion.div key={r.label} className={`wk12v-card${r.win ? " is-win" : ""}`} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, scale: r.win ? [1, 1.05, 1] : 1 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.08 }}>
          <small>{r.label}</small>
          <strong>
            <Num value={r.value} format={inr} />
          </strong>
          {r.extra && <span>{r.extra}</span>}
        </motion.div>
      ))}
    </div>
  );
}

function SipStep({ at, steps, state, onState, config: c }) {
  const s = state.sip || {};
  const save = saver(onState, "sip");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const key = ["played", "both", "lump", "rise"][at];
  const done = !!s[key] || runKey > 0;
  const shown = useTicker(12, 170, runKey, !!s[key]);
  const all = reduce || shown >= 12;
  const navs = at === 3 ? c.rising : c.navs;
  const guessStep = at === 1 ? 1 : at === 3 ? 3 : null;
  const guessed = guessStep === null || state.guesses?.[steps?.[guessStep]?.step_id] !== undefined;

  const sip = sipRun(navs, c.amount);
  const paused = sipRun(navs, c.amount, c.pause);
  const lump = lumpRun(navs, c.amount * 12);
  const ready = done && all;

  let out = null;
  if (ready && at === 0) out = c.texts.played;
  if (ready && at === 1) out = c.texts.paused;
  if (ready && at === 2) out = c.texts.lump_note;
  if (ready && at === 3) out = c.texts.rising;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk12v-stage">
        <Chart c={c} navs={navs} shown={done ? shown : 0} skip={at === 1 && ready ? c.pause : []} lump={(at === 2 || at === 3) && done} runKey={runKey} />
      </div>
      {at === 0 && (
        <div className="wk12v-duel">
          <div className="wk12v-card">
            <small>Units so far</small>
            <strong>
              <Num value={done ? sipRun(navs.slice(0, Math.max(shown, 0)), c.amount).units || 0 : 0} format={(v) => v.toFixed(1)} />
            </strong>
          </div>
          <div className="wk12v-card">
            <small>Put in</small>
            <strong>
              <Num value={done ? shown * c.amount : 0} format={inr} />
            </strong>
          </div>
        </div>
      )}
      {at === 1 && <Duel a={{ label: c.texts.keep, value: ready ? sip.value : 0, win: ready }} b={{ label: c.texts.pause, value: ready ? paused.value + 4000 : 0, extra: ready ? `${inr(paused.value)} ${c.texts.kept_cash}` : null }} />}
      {at >= 2 && <Duel a={{ label: c.texts.sip, value: ready ? sip.value : 0, win: ready && sip.value > lump.value }} b={{ label: c.texts.lump, value: ready ? lump.value : 0, win: ready && lump.value > sip.value }} />}
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={!guessed}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ [key]: true });
        }}
      >
        <PiPlayFill aria-hidden="true" /> {done ? c.texts.again : at === 0 ? c.texts.play : c.texts.both}
      </motion.button>
      <motion.p key={`${guessed}-${!!out}`} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { duration: 0.3 }}>
        {!guessed ? c.texts.guess_first : out}
      </motion.p>
      {at === 0 && <p className="wf-foot">{c.texts.foot}</p>}
    </div>
  );
}

export default function SipYear({ step, steps, state = {}, onState, config }) {
  const at = stepAt(step, 3);
  return <SipStep key={at} at={at} steps={steps} state={state} onState={onState} config={config} />;
}
