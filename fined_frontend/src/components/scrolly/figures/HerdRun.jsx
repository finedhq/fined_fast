// WinterArc Day 20 v2 Chapter 2 — "FOMO and the herd", drawn and animated
// with motion.
//   2.1 Rocket Noodles*'s price line draws itself upward with a rocket at its
//       tip while a crowd of dots runs in to buy along it; Join / Stay out
//       puts Arjun's purple dot at the top or keeps it aside (no marks);
//   2.2 "Play the month": the line arcs over and falls; each dot turns green
//       (bought early, sold to later buyers), amber or red (bought last);
//   2.3 SEBI's FY26 study as 100 dots: grey until the reader guesses, then 88
//       turn red and 12 green, one by one.
// Saved as state.herd = {choice, played}. Prices made up*; the 87.7% is real.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiPlayFill, PiRocketLaunchFill } from "react-icons/pi";
import { NONE, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { mulberry32 } from "./winterarcDays815Math";

const X0 = 30;
const XM = 175;
const X1 = 312;
const py = (v) => 170 - ((v - 60) / 130) * 140;

function crowd(n) {
  const rnd = mulberry32(20);
  return Array.from({ length: n }, (_, i) => ({ i, t: Math.min(5, Math.floor((i / n) * 6)), dx: rnd() * 10 - 5, dy: rnd() * 10 - 5, sx: 8 + rnd() * 40, sy: 176 + rnd() * 18 }));
}

function Chart({ c, phase, choice, runKey }) {
  const reduce = useReducedMotion();
  const rx = (i) => X0 + (i / (c.rise.length - 1)) * (XM - X0);
  const fx = (i) => XM + (i / (c.fall.length - 1)) * (X1 - XM);
  const rise = c.rise.map((v, i) => `${i ? "L" : "M"}${rx(i)} ${py(v)}`).join(" ");
  const fall = c.fall.map((v, i) => `${i ? "L" : "M"}${fx(i)} ${py(v)}`).join(" ");
  const dots = crowd(c.crowd);
  const tone = (t) => (t <= 1 ? "is-early" : t <= 3 ? "is-mid" : "is-late");
  return (
    <svg viewBox="0 0 340 200" className="wk17-svg" role="img" aria-label={phase ? "The price rose to ₹180 then fell to ₹70; the last buyers lost most" : "Rocket Noodles' price rising from ₹100 to ₹180 as a crowd buys"}>
      <text x="6" y={py(180) + 4} className="wk18-tick-t">₹180</text>
      <text x="6" y={py(100) + 4} className="wk18-tick-t">₹100</text>
      <motion.path d={rise} className="wk20-line is-rise" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.4, ease: "easeOut" }} />
      {phase > 0 && <motion.path key={`f${runKey}`} d={fall} className="wk20-line is-fall" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.4, ease: "easeIn" }} />}
      {phase === 0 && (
        <motion.g initial={reduce ? false : { x: rx(0), y: py(c.rise[0]) }} animate={{ x: rx(c.rise.length - 1), y: py(c.rise.at(-1)) }} transition={reduce ? NONE : { duration: 1.4, ease: "easeOut" }}>
          <g transform="translate(-4 -26) rotate(0)" className="wk20-rocket">
            <PiRocketLaunchFill size={24} />
          </g>
        </motion.g>
      )}
      {dots.map((d) => (
        <motion.circle
          key={d.i}
          r="4.5"
          className={`wk20-dot${phase ? ` ${tone(d.t)}` : ""}`}
          initial={reduce ? false : { cx: d.sx, cy: d.sy }}
          animate={{ cx: rx(d.t) + d.dx, cy: py(c.rise[d.t]) + 12 + d.dy }}
          transition={reduce ? NONE : { ...SPRING, delay: 0.3 + d.i * 0.04 }}
        />
      ))}
      {choice && (
        <motion.circle
          key={choice}
          r="7"
          className={`wk20-dot is-arjun${phase && choice === "join" ? " is-late" : ""}`}
          initial={reduce ? false : { cx: 30, cy: 190 }}
          animate={choice === "join" ? { cx: XM - 6, cy: py(180) + 10 } : { cx: 30, cy: 190 }}
          transition={reduce ? NONE : SPRING}
        />
      )}
      {choice && (
        <text x={choice === "join" ? XM - 6 : 44} y={choice === "join" ? py(180) - 2 : 194} textAnchor={choice === "join" ? "middle" : "start"} className="wk20-arjun-t">
          Arjun
        </text>
      )}
    </svg>
  );
}

function Hundred({ on, lost }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 340 190" className="wk17-svg" role="img" aria-label={on ? `${lost} of 100 dots red: lost money` : "100 grey dots"}>
      {Array.from({ length: 100 }, (_, i) => {
        const col = i % 20;
        const row = Math.floor(i / 20);
        const red = i < lost;
        return (
          <motion.circle
            key={i}
            cx={22 + col * 15.5}
            cy={28 + row * 30}
            r="6"
            className="wk20-hdot"
            initial={false}
            animate={{ fill: on ? (red ? "#fa5252" : "#40c057") : "#ced4da", scale: on && !reduce ? [1, 1.25, 1] : 1 }}
            transition={reduce ? NONE : { delay: on ? i * 0.012 : 0, duration: 0.35 }}
          />
        );
      })}
    </svg>
  );
}

export default function HerdRun({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.herd || {};
  const save = saver(onState, "herd");
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(1, 1500, runKey, !!s.played);

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk20-stage">
          <Chart c={c} phase={0} choice={s.choice} runKey={0} />
        </div>
        <div className="wf-act-row">
          <motion.button type="button" className={`wf-act${s.choice === "join" ? " is-on" : " wf-act--ghost"}`} whileTap={{ scale: 0.97 }} onClick={() => save({ choice: "join" })}>
            {c.texts.join}
          </motion.button>
          <motion.button type="button" className={`wf-act${s.choice === "stay" ? " is-on" : " wf-act--ghost"}`} whileTap={{ scale: 0.97 }} onClick={() => save({ choice: "stay" })}>
            {c.texts.stay}
          </motion.button>
        </div>
        <p className="wf-out" aria-live="polite">{s.choice === "join" ? c.texts.joined : s.choice === "stay" ? c.texts.stayed : c.texts.pick}</p>
      </div>
    );
  }

  if (at === 1) {
    const done = (runKey > 0 && p >= 1) || (!!s.played && !runKey);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk20-stage">
          <Chart c={c} phase={runKey || s.played ? 1 : 0} choice={s.choice} runKey={runKey} />
        </div>
        <div className="wk10v-legend wk20-legend">
          <span className="is-early">Bought early</span>
          <span className="is-mid">Middle</span>
          <span className="is-late">Bought last</span>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < 1}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
        {done && <p className="wf-out is-warn" aria-live="polite">{s.choice === "join" ? c.texts.played_join : c.texts.played_stay}</p>}
      </div>
    );
  }

  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk20-stage">
        <Hundred on={guessed} lost={c.sebi.lost} />
      </div>
      <p className="wf-out" aria-live="polite">{guessed ? c.texts.dots : c.texts.guess_first}</p>
      <p className="wf-foot">{c.texts.source}</p>
    </div>
  );
}
