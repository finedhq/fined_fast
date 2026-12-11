// WinterArc Day 13 v2 Chapter 3 — "Three ways to lend", drawn and animated
// with motion.
//   3.1 three tiles (FD, government bond, debt fund) at ₹10,000; after the
//       guess, "RBI raises rates": a news banner drops in, the bond and fund
//       values roll down and shake, the FD's lock pulses and it holds;
//   3.2 the comparison card fills one row at a time, each row sliding in;
//   3.3 tap a need and the tiles built for it spring forward, the rest dim.
// Saved as state.three = {hit, rows, need}. Values after the hike made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiChartLineDownFill, PiLockFill, PiMegaphoneFill, PiScrollFill, PiStackFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr } from "./winterarcDays815Math";

const ICONS = { fd: PiBankFill, bond: PiScrollFill, debt: PiStackFill };

function Tiles({ c, hit, runKey, fits }) {
  const reduce = useReducedMotion();
  const after = { fd: c.start, bond: c.bondAfter, debt: c.start * (1 - c.fundFall / 100) };
  return (
    <div className="wk13v-tiles">
      {c.tiles.map((t, i) => {
        const Icon = ICONS[t.id];
        const v = hit ? after[t.id] : c.start;
        const fell = hit && v < c.start;
        const fit = fits ? fits.includes(t.id) : null;
        return (
          <motion.div
            key={`${t.id}-${runKey}`}
            className={`wk13v-tile is-${t.id}${fell ? " is-fell" : ""}${fit === false ? " is-dim" : ""}${fit ? " is-fit" : ""}`}
            initial={false}
            animate={fell && !reduce ? { x: [0, -5, 5, -3, 0] } : { x: 0, scale: fit ? 1.05 : 1 }}
            transition={fell && !reduce ? { duration: 0.45, delay: 0.6 + i * 0.1 } : reduce ? NONE : SPRING}
          >
            <span className="wk13v-tile-icon">
              <Icon aria-hidden="true" />
            </span>
            <strong>{t.name}</strong>
            <small>{t.note}</small>
            <span className="wk13v-tile-val">
              <Num value={v} format={(x) => inr(Math.round(x))} />
              {fell && (
                <motion.i initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.9 }}>
                  <PiChartLineDownFill aria-label="fell" />
                </motion.i>
              )}
              {hit && t.id === "fd" && (
                <motion.i className="is-lock" initial={false} animate={reduce ? undefined : { scale: [1, 1.4, 1] }} transition={{ duration: 0.5, delay: 0.7 }}>
                  <PiLockFill aria-label="fixed" />
                </motion.i>
              )}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function LendThree({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.three || {};
  const save = saver(onState, "three");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
  const hit = at === 0 && (runKey > 0 || !!s.hit);
  const rows = s.rows || 0;
  const need = c.needs.find((n) => n.id === s.need);

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && (
        <>
          <div className="wk10v-stage wk13v-stage wk13v-col">
            <AnimatePresence>
              {hit && (
                <motion.div key={`news-${runKey}`} className="wk13v-news" initial={reduce ? false : { y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
                  <PiMegaphoneFill aria-hidden="true" /> RBI raises rates
                </motion.div>
              )}
            </AnimatePresence>
            <Tiles c={c} hit={hit} runKey={runKey} />
          </div>
          <motion.button
            type="button"
            className="wf-act"
            whileTap={{ scale: 0.97 }}
            disabled={!guessed}
            onClick={() => {
              setRunKey((k) => k + 1);
              save({ hit: true });
            }}
          >
            <PiMegaphoneFill aria-hidden="true" /> {hit ? c.texts.again : c.texts.rbi}
          </motion.button>
          <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : hit ? c.texts.moved : ""}</p>
        </>
      )}
      {at === 1 && (
        <>
          <div className="wk13v-table" role="table" aria-label="FD, government bond and debt fund compared">
            <div className="wk13v-tr is-head" role="row">
              <span role="columnheader" />
              {c.tiles.map((t) => (
                <span key={t.id} role="columnheader">{t.name}</span>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {c.rows.slice(0, rows).map((r) => (
                <motion.div key={r.label} className="wk13v-tr" role="row" initial={reduce ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SPRING}>
                  <span role="rowheader">{r.label}</span>
                  {c.tiles.map((t) => (
                    <span key={t.id} role="cell">{r[t.id]}</span>
                  ))}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={rows >= c.rows.length} onClick={() => save({ rows: rows + 1 })}>
            {c.texts.next}
          </motion.button>
          {rows >= c.rows.length && <p className="wf-out">{c.texts.full}</p>}
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk13v-stage">
            <Tiles c={c} hit={false} runKey={0} fits={need?.fits} />
          </div>
          <div className="wk11v-chips" role="group" aria-label="Needs">
            {c.needs.map((n) => (
              <motion.button key={n.id} type="button" className={`wf-chip${s.need === n.id ? " is-on" : ""}`} aria-pressed={s.need === n.id} whileTap={{ scale: 0.95 }} onClick={() => save({ need: n.id })}>
                {n.label}
              </motion.button>
            ))}
          </div>
          <p className="wf-out" aria-live="polite">
            {need ? fill(c.texts.fits, { x: need.fits.map((id) => c.tiles.find((t) => t.id === id).name).join(" and ") }) : c.texts.pick}
          </p>
          <p className="wf-foot">{c.texts.foot}</p>
        </>
      )}
    </div>
  );
}
