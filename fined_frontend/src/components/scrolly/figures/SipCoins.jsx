// WinterArc Day 19 v2 Chapter 2 — "The SIP puzzle", drawn and animated with
// motion.
//   2.1 "Play the year": twelve ₹2,000 coins drop onto a 12-month track one
//       by one, each trailing a bar to the year's end that shows how long it
//       stayed invested (12 months for the first, 1 for the last);
//   2.2 the yearly rate hides behind "?" until the reader guesses, then
//       XIRR rolls to ≈14% beside the 7.5% total gain;
//   2.3 Month by month / All on day 1: the twelve coins merge into one
//       ₹24,000 coin with a full-year bar and the rate rolls 14.1% → 7.5%.
// Saved as state.sip = {played, lump}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiPlayFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr, sipXirr } from "./winterarcDays1630Math";

const X0 = 34;
const W = 276;
const mx = (m) => X0 + (m / 12) * W;

function Track({ shown, lump, months }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 340 200" className="wk17-svg" role="img" aria-label={lump ? "All ₹24,000 invested on day 1" : `${shown} of ${months} monthly payments invested`}>
      <line x1={X0} x2={X0 + W} y1="172" y2="172" className="wk19-track" />
      {Array.from({ length: months + 1 }, (_, k) => (
        <g key={k}>
          <line x1={mx(k)} x2={mx(k)} y1="168" y2="176" className="wk18-tick" />
          {k % 3 === 0 && (
            <text x={mx(k)} y="192" textAnchor="middle" className="wk18-tick-t">{k === 0 ? "Start" : k === 12 ? "Today" : `M${k}`}</text>
          )}
        </g>
      ))}
      {lump ? (
        <motion.g key="lump" initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : SPRING} style={{ transformOrigin: `${mx(0)}px 100px` }}>
          <rect x={mx(0)} y="96" width={W} height="14" rx="7" className="wk19-wait is-long" />
          <circle cx={mx(0)} cy="103" r="20" className="wa-coin" />
          <text x={mx(0)} y="107" textAnchor="middle" className="wa-coin-t" style={{ fontSize: 9 }}>₹24k</text>
          <text x={mx(6)} y="88" textAnchor="middle" className="wk16-col-l">invested the whole 12 months</text>
        </motion.g>
      ) : (
        Array.from({ length: shown }, (_, k) => {
          const y = 30 + k * 11;
          return (
            <motion.g key={k} initial={reduce ? false : { y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
              <motion.rect
                x={mx(k)}
                y={y - 4}
                height="8"
                rx="4"
                className="wk19-wait"
                initial={reduce ? false : { width: 0 }}
                animate={{ width: mx(12) - mx(k) }}
                transition={reduce ? NONE : { ...SOFT, delay: 0.15 }}
              />
              <circle cx={mx(k)} cy={y} r="5.5" className="wa-coin" />
              <text x={mx(12) + 6} y={y + 3} className="wk19-wait-t">{12 - k}</text>
            </motion.g>
          );
        })
      )}
      {!lump && shown === months && (
        <text x={mx(12) + 6} y="20" className="wk19-wait-t">months</text>
      )}
    </svg>
  );
}

export default function SipCoins({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const reduce = useReducedMotion();
  const fade = (key, text, warn) => (
    <AnimatePresence mode="wait">
      <motion.p key={key} className={`wf-out${warn ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
        {text}
      </motion.p>
    </AnimatePresence>
  );
  const s = state.sip || {};
  const save = saver(onState, "sip");
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(c.months, 220, runKey, !!s.played);
  const total = c.amount * c.months;
  const xirr = sipXirr(c.amount, c.months, c.end);
  const lumpRate = ((c.end - total) / total) * 100;

  if (at === 0) {
    const shown = runKey ? p : s.played ? c.months : 0;
    return (
      <div className="wf-figure">
        <motion.p className="wf-note" initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { duration: 0.3 }}>{c.notes[0]}</motion.p>
        <div className="wk10v-stage wk19-stage">
          <Track shown={shown} months={c.months} />
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Put in</small>
            <strong><Num value={shown * c.amount} format={(v) => inr(Math.round(v / 100) * 100)} /></strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>Worth today</small>
            <strong>{shown === c.months ? inr(c.end) : "…"}</strong>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < c.months}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
        {shown === c.months && fade("played", c.texts.played)}
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    return (
      <div className="wf-figure">
        <motion.p className="wf-note" initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { duration: 0.3 }}>{c.notes[1]}</motion.p>
        <div className="wk10v-stage wk19-stage">
          <Track shown={c.months} months={c.months} />
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Total gain</small>
            <strong>+{lumpRate.toFixed(1)}%</strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>Yearly rate (XIRR)</small>
            <strong>{guessed ? <Num value={xirr} format={(v) => `${v.toFixed(1)}%`} /> : "?"}</strong>
          </div>
        </div>
        {fade(guessed ? "r" : "g", guessed ? c.texts.revealed : c.texts.guess_first)}
      </div>
    );
  }

  const lump = !!s.lump;
  return (
    <div className="wf-figure">
      <motion.p className="wf-note" initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { duration: 0.3 }}>{c.notes[2]}</motion.p>
      <div className="wk10v-stage wk19-stage">
        <Track shown={c.months} months={c.months} lump={lump} />
      </div>
      <Seg label="How the money went in" value={lump ? "lump" : "monthly"} onPick={(v) => save({ lump: v === "lump" })} options={[{ id: "monthly", label: c.texts.monthly }, { id: "lump", label: c.texts.lump }]} />
      <div className="wk16-stats is-two" aria-live="polite">
        <div className="wk10v-stat">
          <small>Ends at</small>
          <strong>{inr(c.end)}</strong>
        </div>
        <div className="wk10v-stat is-profit">
          <small>Yearly rate</small>
          <strong><Num value={lump ? lumpRate : xirr} format={(v) => `${v.toFixed(1)}%`} /></strong>
        </div>
      </div>
      {fade(lump ? "l" : "m", lump ? c.texts.lump_out : c.texts.monthly_out)}
    </div>
  );
}
