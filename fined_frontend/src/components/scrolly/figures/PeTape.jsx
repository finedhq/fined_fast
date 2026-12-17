// WinterArc Day 18 v2 Chapter 2 — "How many years of profit?" as a tape
// measure, drawn and animated with motion.
//   2.1 "Measure": a yellow tape unrolls from its case while ₹2.40 coins drop
//       onto it one per year until they add up to the ₹60 price: 25;
//   2.2 Kulhad's tape (25) above Chai Tapri's, hidden until the reader
//       guesses; then Tapri's unrolls with fat ₹25 coins and stops at 16;
//   2.3 "Profit doubles": each coin grows to ₹4.80 and the tape springs back
//       from 25 to 12.5.
// Saved as state.pe = {measured, doubled}. All numbers made up*.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiRulerFill, PiTrendUpFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { peRatio } from "./winterarcDays1630Math";

const X0 = 58;
const PER = 8.5; // px per year of profit

function Tape({ y, years, shown, coin, label, price, hidden }) {
  const reduce = useReducedMotion();
  const len = shown * PER;
  const coins = Math.ceil(shown - 1e-9);
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x="10" y="-6" width="44" height="44" rx="10" className="wk18-case" />
      <circle cx="32" cy="16" r="9" className="wk18-case-dot" />
      <motion.rect x={X0} y="10" height="16" rx="3" className="wk18-tape" initial={false} animate={{ width: Math.max(4, len) }} transition={reduce ? NONE : SOFT} />
      {Array.from({ length: Math.floor(shown) + 1 }, (_, k) => (
        <line key={k} x1={X0 + k * PER} x2={X0 + k * PER} y1="10" y2={k % 5 ? 16 : 22} className="wk18-tick" />
      ))}
      {Array.from({ length: Math.floor(shown / 5) }, (_, k) => (
        <text key={`n${k}`} x={X0 + (k + 1) * 5 * PER} y="38" textAnchor="middle" className="wk18-tick-t">{(k + 1) * 5}</text>
      ))}
      {Array.from({ length: coins }, (_, k) => (
        <motion.circle
          key={`c${k}-${coin}`}
          cx={X0 + k * PER + PER / 2}
          cy="2"
          r={Math.min(PER / 2 - 0.5, 2.6 + coin / 6)}
          className="wa-coin"
          initial={reduce ? false : { y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={reduce ? NONE : SPRING}
        />
      ))}
      <text x="10" y="-14" className="wk18-tape-l">{label}</text>
      {!hidden && shown >= years - 1e-9 && (
        <motion.g initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SPRING}>
          <rect x={X0 + len + 6} y="5" width="64" height="26" rx="13" className="wk16-tag" />
          <text x={X0 + len + 38} y="22" textAnchor="middle" className="wk18-tag-t">
            P/E {Number.isInteger(years) ? years : years.toFixed(1)}
          </text>
        </motion.g>
      )}
      <text x={X0} y="-14" dx="70" className="wk18-tape-s">₹{price} ÷ ₹{coin.toFixed(2).replace(/\.00$/, "")} EPS</text>
    </g>
  );
}

export default function PeTape({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.pe || {};
  const save = saver(onState, "pe");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const [tapriKey, setTapriKey] = useState(0);
  const kPE = peRatio(c.kulhad.price, c.kulhad.eps);
  const tPE = peRatio(c.tapri.price, c.tapri.eps);
  const p = useTicker(Math.round(kPE), 60, runKey, !!s.measured);
  const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const tp = useTicker(Math.round(tPE), 90, tapriKey, false);

  if (at === 0) {
    const shown = runKey ? p : s.measured ? kPE : 0;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk18-stage">
          <svg viewBox="0 0 340 120" className="wk17-svg" role="img" aria-label={`Kulhad: ${Math.round(shown)} of ${kPE} slices of profit`}>
            <Tape y={52} years={kPE} shown={shown} coin={c.kulhad.eps} label={c.kulhad.name} price={c.kulhad.price} />
          </svg>
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Slices of ₹2.40</small>
            <strong><Num value={shown} format={(v) => String(Math.round(v))} /></strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>Adds up to</small>
            <strong><Num value={shown * c.kulhad.eps} format={(v) => `₹${Math.round(v)}`} /></strong>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < Math.round(kPE)}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ measured: true });
          }}
        >
          <PiRulerFill aria-hidden="true" /> {s.measured ? c.texts.again : c.texts.measure}
        </motion.button>
        {shown >= kPE && <p className="wf-out">{c.texts.measured}</p>}
      </div>
    );
  }

  if (at === 1) {
    const tShown = !guessed ? 0 : tapriKey ? tp : tPE;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk18-stage">
          <svg viewBox="0 0 340 170" className="wk17-svg" role="img" aria-label={guessed ? `Kulhad P/E ${kPE}; Tapri P/E ${tPE}` : `Kulhad P/E ${kPE}; Tapri hidden`}>
            <Tape y={40} years={kPE} shown={kPE} coin={c.kulhad.eps} label={c.kulhad.name} price={c.kulhad.price} />
            <Tape y={122} years={tPE} shown={tShown} coin={c.tapri.eps} label={c.tapri.name} price={c.tapri.price} hidden={!guessed} />
            {!guessed && (
              <motion.text x="150" y="146" textAnchor="middle" className="wk10v-q" animate={reduce ? {} : { scale: [1, 1.15, 1] }} transition={reduce ? NONE : { repeat: Infinity, duration: 1.6 }}>
                ?
              </motion.text>
            )}
          </svg>
        </div>
        {guessed && (
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={() => setTapriKey((k) => k + 1)}>
            <PiRulerFill aria-hidden="true" /> {c.texts.again}
          </motion.button>
        )}
        <p className="wf-out" aria-live="polite">{guessed ? c.texts.compared : c.texts.guess_first}</p>
      </div>
    );
  }

  const e = s.doubled ? c.kulhad.eps * 2 : c.kulhad.eps;
  const years = peRatio(c.kulhad.price, e);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk18-stage">
        <svg viewBox="0 0 340 120" className="wk17-svg" role="img" aria-label={`P/E ${years}`}>
          <Tape y={52} years={years} shown={years} coin={e} label={c.kulhad.name} price={c.kulhad.price} />
        </svg>
      </div>
      <div className="wk16-stats is-two" aria-live="polite">
        <div className="wk10v-stat is-profit">
          <small>Profit per share</small>
          <strong><Num value={e} format={(v) => `₹${v.toFixed(2)}`} /></strong>
        </div>
        <div className="wk10v-stat">
          <small>P/E at ₹60</small>
          <strong><Num value={years} format={(v) => v.toFixed(1).replace(/\.0$/, "")} /></strong>
        </div>
      </div>
      <motion.button type="button" className={`wf-act${s.doubled ? " is-on" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ doubled: !s.doubled })}>
        <PiTrendUpFill aria-hidden="true" /> {s.doubled ? c.texts.undo : c.texts.double}
      </motion.button>
      <p className="wf-out" aria-live="polite">{s.doubled ? c.texts.doubled : c.texts.today}</p>
    </div>
  );
}
