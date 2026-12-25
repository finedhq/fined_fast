// WinterArc Day 23 v2 Chapter 1 — "One candle", drawn and animated with
// motion.
//   1.1 "Play the day": a price dot ticks up and down a scale while the
//       candle beside it grows live (body from the open, wicks stretching to
//       the running high and low); O/H/L/C labels spring on at the close;
//   1.2 the finished candle stays grey until the reader guesses, then fills
//       green with a spring;
//   1.3 the reader taps ₹57 / ₹60 / ₹63 for the close and the body springs to
//       its new size and colour.
// Saved as state.candle = {played, close}. All prices made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiPlayFill } from "react-icons/pi";
import { DAY_TICKS } from "./kulhadPrices";
import { Seg } from "./WaKit";
import { NONE, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";

// `config.ticks`, `scale` and `hideColour` (grey until the guess) are optional:
// the /try story plays another day.
const SCALE = { lo: 56, hi: 66, grid: [56, 58, 60, 62, 64, 66] };
const yFor = ({ lo, hi }) => (v) => 180 - ((v - lo) / (hi - lo)) * 160;

// The body eases instead of springing: a spring overshoots to a negative height
// when the box shrinks to almost nothing (close = open).
const BODY = { duration: 0.35, ease: "easeOut" };

function Candle({ o, h, l, c, tone, labels, y }) {
  const reduce = useReducedMotion();
  const top = y(Math.max(o, c));
  const bot = y(Math.min(o, c));
  const cls = tone || (c > o ? "is-up" : c < o ? "is-down" : "is-flat");
  return (
    <g>
      <motion.line x1="252" x2="252" initial={false} animate={{ y1: y(h), y2: y(l) }} transition={reduce ? NONE : SPRING} className={`wk23-wick ${cls}`} />
      <motion.rect x="230" width="44" rx="4" initial={false} animate={{ y: top, height: Math.max(2, bot - top) }} transition={reduce ? NONE : BODY} className={`wk23-body ${cls}`} />
      <AnimatePresence>
        {labels &&
          [
            { t: `High ₹${h}`, v: h, dx: 32 },
            { t: `Low ₹${l}`, v: l, dx: 32 },
            ...(o === c ? [{ t: `Open = close ₹${o}`, v: o, dx: -32 }] : [
              { t: `Open ₹${o}`, v: o, dx: -32 },
              { t: `Close ₹${c}`, v: c, dx: -32 },
            ]),
          ].map((L, i) => (
            <motion.text
              key={L.t}
              x={252 + L.dx}
              y={y(L.v) + 4}
              textAnchor={L.dx > 0 ? "start" : "end"}
              className="wk23-lab"
              initial={reduce ? false : { opacity: 0, x: L.dx > 0 ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={reduce ? NONE : { ...SPRING, delay: i * 0.08 }}
            >
              {L.t}
            </motion.text>
          ))}
      </AnimatePresence>
    </g>
  );
}

function Scale({ grid, y }) {
  return (
    <g>
      {grid.map((v) => (
        <g key={v}>
          <line x1="40" x2="320" y1={y(v)} y2={y(v)} className="wk22-grid" />
          <text x="34" y={y(v) + 3} textAnchor="end" className="wk22-axis">₹{v}</text>
        </g>
      ))}
    </g>
  );
}

export default function CandleBuilder({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const ticks = c.ticks || DAY_TICKS;
  const scale = c.scale || SCALE;
  const y = yFor(scale);
  const s = state.candle || {};
  const save = saver(onState, "candle");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(ticks.length, 140, runKey, !!s.played);
  const full = { o: ticks[0], h: Math.max(...ticks), l: Math.min(...ticks), c: ticks.at(-1) };

  if (at === 0) {
    const n = runKey ? Math.max(1, p) : s.played ? ticks.length : 1;
    const seen = ticks.slice(0, n);
    const cur = seen.at(-1);
    const done = n === ticks.length && (s.played || runKey);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk23-stage">
          <svg viewBox="0 0 340 200" className="wk22-chart" role="img" aria-label={`Price now ₹${cur}; high ${Math.max(...seen)}, low ${Math.min(...seen)}`}>
            <Scale grid={scale.grid} y={y} />
            <motion.path
              d={seen.map((v, i) => `${i ? "L" : "M"}${48 + i * 5} ${y(v)}`).join(" ")}
              className="wk23-ticks"
              initial={false}
            />
            <motion.circle r="6" className="wk23-dot" initial={false} animate={{ cx: 48 + (n - 1) * 5, cy: y(cur) }} transition={reduce ? NONE : { type: "spring", stiffness: 300, damping: 22 }} />
            <Candle y={y} o={ticks[0]} h={Math.max(...seen)} l={Math.min(...seen)} c={cur} labels={done} tone={c.hideColour ? "is-grey" : undefined} />
          </svg>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < ticks.length}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
        {done && <p className="wf-out" aria-live="polite">{c.texts.played}</p>}
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk23-stage">
          <svg viewBox="0 0 340 200" className="wk22-chart" role="img" aria-label={guessed ? `A ${full.c > full.o ? "green" : "red"} candle: open ₹${full.o}, close ₹${full.c}` : "A grey candle, colour hidden"}>
            <Scale grid={scale.grid} y={y} />
            <Candle y={y} {...full} tone={guessed ? undefined : "is-grey"} labels />
          </svg>
        </div>
        <p className="wf-out" aria-live="polite">{guessed ? c.texts.green : c.texts.guess_first}</p>
      </div>
    );
  }

  const close = s.close ?? c.closes[0];
  const k = { o: c.open, h: Math.max(c.open, close) + 1.2, l: Math.min(c.open, close) - 1, c: close };
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk23-stage">
        <svg viewBox="0 0 340 200" className="wk22-chart" role="img" aria-label={`Open ₹${c.open}, close ₹${close}`}>
          <Scale grid={scale.grid} y={y} />
          <Candle y={y} {...k} labels />
        </svg>
      </div>
      <Seg label="Closing price" value={close} onPick={(v) => save({ close: v })} options={c.closes.map((v) => ({ id: v, label: `Close ₹${v}` }))} />
      <AnimatePresence mode="wait">
        <motion.p key={close} className={`wf-out${close < c.open ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {close < c.open ? c.texts.red : close > c.open ? c.texts.up : c.texts.flat}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
