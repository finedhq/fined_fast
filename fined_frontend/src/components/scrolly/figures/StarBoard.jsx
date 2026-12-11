// WinterArc Day 12 v2 Chapter 2 — "Pick the star", drawn and animated with
// motion.
//   2.1 an active fund (a manager at a desk) and an index fund (a copier)
//       race ₹1 lakh for 10 years at the same 12%* before costs: two coin
//       stacks rise and counters roll to ₹2,71,408 vs ₹3,05,083;
//   2.2 ten made-up funds on last year's leaderboard; bars spring out past a
//       dashed index line; tap one to back it (a star pins to it);
//   2.3 after the guess, "Play next year": the rows re-sort themselves with a
//       layout animation, the ones under the index dim, and the reader's pick
//       stays outlined. SPIVA India result underneath.
// Saved as state.stars = {raced, pick, played}. Funds and returns made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCopyFill, PiPlayFill, PiStarFill, PiUserFocusFill } from "react-icons/pi";
import { Coin, Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { afterCost, fill, inr, pct } from "./winterarcDays815Math";

/* 2.1 · costs race */
function Race({ c, s, save }) {
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const ran = runKey > 0 || !!s.raced;
  const vA = afterCost(c.start, c.gross, c.costs.active, c.years);
  const vI = afterCost(c.start, c.gross, c.costs.index, c.years);
  const lanes = [
    { id: "active", label: c.texts.active, v: vA, Icon: PiUserFocusFill, x: 90 },
    { id: "index", label: c.texts.index, v: vI, Icon: PiCopyFill, x: 230 },
  ];
  const coins = (v) => Math.round((v / vI) * 9);
  return (
    <>
      <div className="wk10v-stage wk12v-stage">
        <svg className="wk12v-svg" viewBox="0 0 320 190" role="img" aria-label={`After 10 years: active ${inr(vA)}, index ${inr(vI)}`}>
          {lanes.map((l) => (
            <g key={l.id}>
              <circle cx={l.x} cy="160" r="20" className={`wk12v-who is-${l.id}`} />
              <g transform={`translate(${l.x - 12} 148)`} className={`wk12v-who-icon is-${l.id}`}>
                <l.Icon size={24} />
              </g>
              {Array.from({ length: ran ? coins(l.v) : 2 }, (_, k) => (
                <motion.g key={`${l.id}-${runKey}-${k}`} initial={reduce ? false : { y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: ran ? 0.1 + k * 0.12 : 0 }}>
                  <g transform={`translate(${l.x} ${128 - k * 12})`}>
                    <Coin r={12} />
                  </g>
                </motion.g>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <div className="wk12v-duel" aria-live="polite">
        {lanes.map((l) => (
          <div key={l.id} className={`wk12v-card${ran && l.id === "index" ? " is-win" : ""}`}>
            <small>{l.label}</small>
            <strong>
              <Num value={ran ? l.v : c.start} format={inr} />
            </strong>
          </div>
        ))}
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ raced: true });
        }}
      >
        <PiPlayFill aria-hidden="true" /> {ran ? c.texts.again : c.texts.run}
      </motion.button>
      {ran && (
        <motion.p className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 1.2 }}>
          {fill(c.texts.gap, { g: inr(vI - vA) })}
        </motion.p>
      )}
    </>
  );
}

/* 2.2 / 2.3 · the leaderboard */
function Board({ c, s, save, next, canPick }) {
  const reduce = useReducedMotion();
  const val = (f) => (next ? f.next : f.last);
  const line = next ? c.indexNext : c.indexLast;
  const rows = [...c.funds].sort((a, b) => val(b) - val(a));
  const lo = -5;
  const hi = 30;
  const w = (v) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <motion.ol className="wk12v-board" layout={!reduce}>
      {rows.map((f, i) => {
        const v = val(f);
        const below = next && v < line;
        const mine = s.pick === f.id;
        return (
          <motion.li key={f.id} layout={!reduce} transition={reduce ? NONE : SOFT} className={`wk12v-row${below ? " is-below" : ""}${mine ? " is-mine" : ""}`}>
            <button type="button" disabled={!canPick} aria-pressed={mine} onClick={() => save({ pick: f.id })}>
              <span className="wk12v-rank">{i + 1}</span>
              <span className="wk12v-name">
                {f.name}*
                <AnimatePresence>
                  {mine && (
                    <motion.i initial={reduce ? false : { scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={reduce ? NONE : SPRING} className="wk12v-star" aria-label="your pick">
                      <PiStarFill />
                    </motion.i>
                  )}
                </AnimatePresence>
              </span>
              <span className="wk12v-track">
                <motion.span className={`wk12v-fill${v < 0 ? " is-neg" : ""}`} initial={reduce ? false : { width: w(0) }} animate={{ width: w(v) }} transition={reduce ? NONE : { ...SOFT, delay: 0.05 * i }} />
                <span className="wk12v-index" style={{ left: w(line) }} />
              </span>
              <span className="wk12v-val">{pct(v, 0)}</span>
            </button>
          </motion.li>
        );
      })}
    </motion.ol>
  );
}

export default function StarBoard({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.stars || {};
  const save = saver(onState, "stars");
  const reduce = useReducedMotion();
  const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const pick = c.funds.find((f) => f.id === s.pick);
  const [played, setPlayed] = useState(false);
  const next = at === 2 && (played || !!s.played);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && <Race c={c} s={s} save={save} />}
      {at > 0 && (
        <>
          <p className="wk12v-legend">
            <span className="wk12v-index-key" /> {c.texts.index_line} {pct(next ? c.indexNext : c.indexLast, 0)}
          </p>
          <Board c={c} s={s} save={save} next={next} canPick={at === 1} />
        </>
      )}
      {at === 1 && <p className="wf-out" aria-live="polite">{pick ? fill(c.texts.picked, { f: `${pick.name}*` }) : c.texts.pick}</p>}
      {at === 2 && (
        <>
          <motion.button
            type="button"
            className="wf-act"
            whileTap={{ scale: 0.97 }}
            disabled={!guessed || !pick || next}
            onClick={() => {
              setPlayed(true);
              save({ played: true });
            }}
          >
            <PiPlayFill aria-hidden="true" /> {c.texts.play}
          </motion.button>
          <p className="wf-out" aria-live="polite">
            {!guessed ? c.texts.guess_first : !pick ? c.texts.pick_first : next ? (
              <>
                {c.texts.beat} {fill(c.texts.yours, { r: pct(pick.next, 0) })}
              </>
            ) : null}
          </p>
          {next && (
            <motion.p className="wf-foot" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 0.8 }}>
              {c.texts.source} {c.texts.foot}
            </motion.p>
          )}
        </>
      )}
    </div>
  );
}
