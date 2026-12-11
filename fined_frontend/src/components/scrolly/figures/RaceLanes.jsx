// WinterArc Day 15 v2 Chapter 1 — "The wrong race", drawn and animated with
// motion.
//   1.1 three runners on one track; after the guess they sprint to last
//       year's return and a crown lands on B;
//   1.2 the track splits into two category lanes and the runners slide over;
//   1.3 each lane's benchmark finish line drops in; the crown hops to A;
//   1.4 A's five years against its benchmark grow as bars above and below 0.
// Saved as state.race = {ran, lines, years}. All values made up*.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiCrownFill, PiFlagCheckeredFill, PiPersonSimpleRunFill, PiPlayFill } from "react-icons/pi";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";

const X0 = 70;
const W = 270;
const MAX = 40;
const xOf = (r) => X0 + (r / MAX) * W;

function Track({ c, ran, split, lines, runKey }) {
  const reduce = useReducedMotion();
  const order = split ? ["a", "c", "b"] : ["a", "b", "c"];
  const rowY = (id) => {
    const k = order.indexOf(id);
    return 30 + k * 40 + (split && id === "b" ? 22 : 0);
  };
  const crown = lines ? "a" : "b";
  const crownF = c.funds.find((f) => f.id === crown);
  return (
    <svg viewBox="0 0 360 190" className="wk15v-svg" role="img" aria-label="Three funds racing on last year's returns">
      {split ? (
        <>
          <motion.rect x="4" y="12" width="352" height="96" rx="10" className="wk15v-lane is-large" initial={reduce ? false : { opacity: 0, scaleY: 0.6 }} animate={{ opacity: 1, scaleY: 1 }} transition={reduce ? NONE : SPRING} />
          <motion.rect x="4" y="122" width="352" height="56" rx="10" className="wk15v-lane is-small" initial={reduce ? false : { opacity: 0, scaleY: 0.6 }} animate={{ opacity: 1, scaleY: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.1 }} />
          <text x="12" y="26" className="wk15v-cat">{c.cats.large}</text>
          <text x="12" y="136" className="wk15v-cat">{c.cats.small}</text>
        </>
      ) : (
        <rect x="4" y="12" width="352" height="130" rx="10" className="wk15v-lane" />
      )}
      {lines &&
        [
          { r: 13, y1: 14, y2: 106 },
          { r: 38, y1: 124, y2: 176 },
        ].map((b, i) => (
          <motion.g key={b.r} initial={reduce ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.25 }}>
            <line x1={xOf(b.r)} x2={xOf(b.r)} y1={b.y1} y2={b.y2} className="wk15v-finish" />
            <text x={xOf(b.r) + 4} y={b.y2 - 5} className="wk15v-finish-t">+{b.r}%*</text>
          </motion.g>
        ))}
      {c.funds.map((f, i) => (
        <motion.g key={f.id} initial={false} animate={{ y: rowY(f.id) }} transition={reduce ? NONE : SPRING}>
          <text x="12" y="16" className="wk15v-name">{f.label}</text>
          <line x1={X0} x2={xOf(MAX)} y1="12" y2="12" className="wk15v-ground" />
          <motion.g
            key={`r-${runKey}`}
            initial={reduce || !runKey ? false : { x: 0 }}
            animate={{ x: ran ? xOf(f.r) - X0 : 0 }}
            transition={reduce ? NONE : { ...SOFT, delay: i * 0.08 }}
          >
            <g transform={`translate(${X0 - 10} -6)`}>
              <PiPersonSimpleRunFill className={`wk15v-runner is-${f.id}`} width="20" height="20" />
            </g>
            {ran && (
              <text x={X0 + 14} y="10" className="wk15v-pct">
                +{f.r}%
              </text>
            )}
          </motion.g>
        </motion.g>
      ))}
      {ran && (
        <motion.g initial={false} animate={{ x: xOf(crownF.r) - 10, y: rowY(crown) - 26 }} transition={reduce ? NONE : { ...SPRING, delay: runKey ? 0.9 : 0 }}>
          <PiCrownFill className="wk15v-crown" width="20" height="20" />
        </motion.g>
      )}
    </svg>
  );
}

function Years({ c, shown }) {
  const reduce = useReducedMotion();
  const H = 40;
  return (
    <svg viewBox="0 0 360 120" className="wk15v-svg" role="img" aria-label="Fund A against its benchmark over five made-up years">
      <line x1="20" x2="340" y1="60" y2="60" className="wk15v-zero" />
      {c.excess.map((e, i) => {
        const h = (Math.abs(e) / 3) * H;
        const x = 40 + i * 62;
        return (
          <g key={i}>
            <motion.rect
              x={x}
              width="36"
              rx="4"
              className={e >= 0 ? "wk15v-bar is-up" : "wk15v-bar is-down"}
              initial={false}
              animate={{ height: shown ? h : 0, y: shown ? (e >= 0 ? 60 - h : 60) : 60 }}
              transition={reduce ? NONE : { ...SOFT, delay: i * 0.15 }}
            />
            {shown && (
              <text x={x + 18} y={e >= 0 ? 60 - h - 4 : 60 + h + 12} textAnchor="middle" className="wk15v-pct">
                {e > 0 ? `+${e}` : `−${Math.abs(e)}`}
              </text>
            )}
            <text x={x + 18} y="116" textAnchor="middle" className="wk15v-cat">Y{i + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function RaceLanes({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.race || {};
  const save = saver(onState, "race");
  const [runKey, setRunKey] = useState(0);
  const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
  const ran = at > 0 || runKey > 0 || !!s.ran;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at < 3 && (
        <div className="wk10v-stage wk15v-stage">
          <Track c={c} ran={ran} split={at >= 1} lines={at === 2 && !!s.lines} runKey={runKey} />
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
              save({ ran: true });
            }}
          >
            <PiPlayFill aria-hidden="true" /> {ran ? c.texts.again : c.texts.run}
          </motion.button>
          <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : ran ? c.texts.ran : ""}</p>
        </>
      )}
      {at === 2 && (
        <>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!!s.lines} onClick={() => save({ lines: true })}>
            <PiFlagCheckeredFill aria-hidden="true" /> {c.texts.bench}
          </motion.button>
          {s.lines && <p className="wf-out" aria-live="polite">{c.texts.crowned}</p>}
        </>
      )}
      {at === 3 && (
        <>
          <div className="wk10v-stage wk15v-stage">
            <Years c={c} shown={!!s.years} />
          </div>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!!s.years} onClick={() => save({ years: true })}>
            {c.texts.stretch}
          </motion.button>
          {s.years && <p className="wf-out" aria-live="polite">{c.texts.long}</p>}
        </>
      )}
    </div>
  );
}
