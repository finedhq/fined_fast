// WinterArc Day 12 v2 Chapter 3 — "Copy the index", drawn and animated with
// motion.
//   3.1 "Split ₹1,000": Arjun's big coin bursts into small coins that fly to
//       five company rows, whose bars spring out in the FinEd Five's weights
//       (₹400 / ₹250 / ₹150 / ₹120 / ₹80);
//   3.2 after the guess, "Apply the index change": Kisan Seeds slides out,
//       Green Cart slides in at the same weight, a "follows the index" stamp
//       lands;
//   3.3 good year / bad year: the index line and the fund line draw
//       themselves together, ending +12.0 / +11.8% or −8.0 / −8.2%.
// Saved as state.copy = {split, swapped, year}. Companies and returns made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowsClockwiseBold, PiCoinsFill } from "react-icons/pi";
import { Seg } from "./WaKit";
import { Coin } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr } from "./winterarcDays815Math";

function Rows({ c, list, split, runKey }) {
  const reduce = useReducedMotion();
  return (
    <ul className="wk12v-rows">
      <AnimatePresence initial={false} mode="popLayout">
        {list.map((k, i) => (
          <motion.li
            key={k.id}
            layout={!reduce}
            className="wk12v-co"
            initial={reduce ? false : { x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? undefined : { x: -80, opacity: 0, transition: { duration: 0.35 } }}
            transition={reduce ? NONE : SPRING}
          >
            <span className="wk12v-co-name">{k.name}</span>
            <span className="wk12v-co-track">
              <motion.span style={{ background: k.tint }} initial={false} animate={{ width: split ? `${k.w * 2.2}%` : "0%" }} transition={reduce ? NONE : { ...SOFT, delay: split ? 0.5 + i * 0.1 : 0 }} />
            </span>
            <span className="wk12v-co-val">{split ? inr((c.amount * k.w) / 100) : "–"}</span>
            {split && !reduce && runKey > 0 && (
              <motion.i key={`coin-${runKey}`} className="wk12v-flycoin" initial={{ x: -120, y: -40 - i * 30, opacity: 0 }} animate={{ x: 0, y: 0, opacity: [0, 1, 0] }} transition={{ duration: 0.6, delay: i * 0.08 }}>
                <svg viewBox="-8 -8 16 16" width="16" height="16" aria-hidden="true">
                  <Coin r={7} />
                </svg>
              </motion.i>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function Lines({ c, year }) {
  const reduce = useReducedMotion();
  const y = c.years[year];
  const all = [...c.years.good.index, ...c.years.bad.index, ...c.years.good.fund, ...c.years.bad.fund];
  const lo = Math.min(...all) - 2;
  const hi = Math.max(...all) + 2;
  const X = (k) => 24 + k * 50;
  const Y = (v) => 150 - ((v - lo) / (hi - lo)) * 130;
  const path = (arr) => arr.map((v, k) => `${k ? "L" : "M"} ${X(k)} ${Y(v)}`).join(" ");
  const end = (arr) => arr[arr.length - 1] - 100;
  return (
    <svg className="wk12v-svg" viewBox="0 0 352 168" role="img" aria-label={`${y.label}: index ${end(y.index).toFixed(1)}%, fund ${end(y.fund).toFixed(1)}%`}>
      <line x1="20" x2="275" y1={Y(100)} y2={Y(100)} className="wk12v-base is-dash" />
      <text x="4" y={Y(100) + 3} className="wk12v-axis">0%</text>
      <motion.path key={`f-${year}`} d={path(y.fund)} className="wk12v-fline" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.1, ease: "easeInOut", delay: 0.15 }} />
      <motion.path key={`i-${year}`} d={path(y.index)} className="wk12v-iline" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.1, ease: "easeInOut" }} />
      <motion.g key={`t-${year}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 1.2 }}>
        <text x="280" y={Y(y.index[5]) - 4} className="wk12v-end is-index">
          {c.texts.index} {end(y.index) > 0 ? "+" : "−"}{Math.abs(end(y.index)).toFixed(1)}%
        </text>
        <text x="280" y={Y(y.fund[5]) + 12} className="wk12v-end is-fund">
          {c.texts.fund} {end(y.fund) > 0 ? "+" : "−"}{Math.abs(end(y.fund)).toFixed(1)}%
        </text>
      </motion.g>
    </svg>
  );
}

export default function IndexCopy({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.copy || {};
  const save = saver(onState, "copy");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const split = at > 0 || !!s.split;
  const swapped = at === 2 || (at === 1 && !!s.swapped);
  const list = swapped ? c.companies.map((k) => (k.id === c.swap.out ? c.swap.in : k)) : c.companies;
  const year = s.year || "good";

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at < 2 && (
        <div className="wk10v-stage wk12v-stage wk12v-split">
          <motion.div className="wk12v-bigcoin" key={`big-${runKey}`} animate={runKey && !reduce ? { scale: [1, 1.2, 0.9, 1] } : { scale: 1 }} transition={{ duration: 0.5 }} aria-hidden="true">
            <svg viewBox="-22 -22 44 44" width="52" height="52">
              <Coin r={20} label="₹1k" />
            </svg>
          </motion.div>
          <Rows c={c} list={list} split={split} runKey={runKey} />
          <AnimatePresence>
            {swapped && at === 1 && (
              <motion.span className="wk12v-stamp" initial={reduce ? false : { scale: 2.2, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 }}>
                Follows the index
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      )}
      {at === 0 && (
        <>
          <motion.button
            type="button"
            className="wf-act"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setRunKey((k) => k + 1);
              save({ split: true });
            }}
          >
            <PiCoinsFill aria-hidden="true" /> {s.split ? c.texts.again : c.texts.split}
          </motion.button>
          {s.split && <p className="wf-out">{c.texts.weights}</p>}
        </>
      )}
      {at === 1 && (
        <>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!guessed || swapped} onClick={() => save({ swapped: true })}>
            <PiArrowsClockwiseBold aria-hidden="true" /> {c.texts.apply}
          </motion.button>
          <p className="wf-out" aria-live="polite">
            {!guessed ? c.texts.guess_first : swapped ? c.texts.applied : ""}
          </p>
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk12v-stage">
            <Lines c={c} year={year} />
          </div>
          <Seg label="Which year" value={year} onPick={(v) => save({ year: v })} options={[{ id: "good", label: c.years.good.label }, { id: "bad", label: c.years.bad.label }]} />
          <p className="wf-out" aria-live="polite">{year === "good" ? c.texts.good : c.texts.bad}</p>
        </>
      )}
    </div>
  );
}
