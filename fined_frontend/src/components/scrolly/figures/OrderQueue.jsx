// WinterArc Day 25 v2 Chapter 2 — "Market or limit", the order queue,
// drawn and animated with motion.
//   2.1 "Send market order": the sellers' bars shrink from the cheapest up
//       as 100 shares are taken (50 at ₹60.00, 50 of the ₹60.20) and an
//       average-price counter rolls to ₹60.10;
//   2.2 after the guess, a ₹59.80 limit order slides into the buyers' side
//       and waits, pulsing, until the market closes and it is stamped "expired";
//   2.3 the reader steps a limit from ₹59.60 to ₹60.60; bars fill to the
//       shares that limit would take, with the average.
// Saved as state.orders = {market, limit, mine}. All prices made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiClockFill, PiMinusBold, PiPaperPlaneTiltFill, PiPlusBold } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, fillOrder } from "./winterarcDays1630Math";

function Book({ c, taken, mine, waitAt }) {
  const reduce = useReducedMotion();
  const max = c.max || 120;
  return (
    <div className="wk25-book">
      <span className="wk25-side">Sellers</span>
      {[...c.sellers].reverse().map((lv) => {
        const idx = c.sellers.indexOf(lv);
        const before = c.sellers.slice(0, idx).reduce((s, x) => s + x.qty, 0);
        const take = Math.max(0, Math.min(lv.qty, taken - before));
        const remain = lv.qty - take;
        return (
          <div key={lv.price} className="wk25-row is-ask">
            <b>₹{lv.price.toFixed(2)}</b>
            <span className="wk25-bar">
              <motion.i initial={false} animate={{ width: `${(remain / max) * 100}%` }} transition={reduce ? NONE : { ...SOFT, delay: 0.2 + idx * 0.35 }} />
              {take > 0 && <motion.em initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 0.3 + idx * 0.35 }}>−{take}</motion.em>}
            </span>
            <small>{remain}</small>
          </div>
        );
      })}
      <span className="wk25-side">Buyers</span>
      {[...(mine != null ? [{ price: mine, qty: c.qty, mine: true }] : []), ...c.buyers].sort((a, b) => b.price - a.price).map((lv) => (
        <motion.div key={`${lv.price}-${lv.mine ? "m" : "o"}`} className={`wk25-row is-bid${lv.mine ? " is-mine" : ""}`} initial={lv.mine && !reduce ? { x: 40, opacity: 0 } : false} animate={{ x: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
          <b>₹{lv.price.toFixed(2)}</b>
          <span className="wk25-bar">
            <motion.i animate={lv.mine && waitAt && !reduce ? { opacity: [1, 0.5, 1] } : { opacity: 1 }} transition={lv.mine && waitAt ? { repeat: Infinity, duration: 1.2 } : NONE} style={{ width: `${(lv.qty / max) * 100}%` }} />
          </span>
          <small>{lv.mine ? "Arjun" : lv.qty}</small>
        </motion.div>
      ))}
    </div>
  );
}

export default function OrderQueue({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.orders || {};
  const save = saver(onState, "orders");
  const reduce = useReducedMotion();
  const [key, setKey] = useState(0);

  if (at === 0) {
    const r = fillOrder(c.sellers, c.qty);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk25-stage wk13v-col">
          <Book key={key} c={c} taken={s.market ? c.qty : 0} />
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Shares bought</small>
            <strong><Num value={s.market ? r.filled : 0} format={(v) => String(Math.round(v))} /></strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>Average price</small>
            <strong>{s.market ? <Num value={r.avg} format={(v) => `₹${v.toFixed(2)}`} /> : "–"}</strong>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setKey((k) => k + 1);
            save({ market: true });
          }}
        >
          <PiPaperPlaneTiltFill aria-hidden="true" /> {s.market ? c.texts.again : c.texts.send}
        </motion.button>
        {s.market && <p className="wf-out">{c.texts.filled}</p>}
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    const sent = guessed && !!s.limit;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk25-stage wk13v-col">
          <Book c={c} taken={0} mine={sent ? c.limitGuess : null} waitAt={sent} />
          <AnimatePresence>
            {sent && (
              <motion.div key="clock" className="wk25-clock" initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 1.2 }}>
                <PiClockFill aria-hidden="true" /> Market closed · expired
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!guessed} onClick={() => save({ limit: true })}>
          <PiPaperPlaneTiltFill aria-hidden="true" /> {c.texts.sendLimit}
        </motion.button>
        <p className="wf-out" aria-live="polite">{sent ? c.texts.waiting : c.texts.guess_first}</p>
      </div>
    );
  }

  const L = c.limit;
  const mine = s.mine ?? L.start;
  const r = fillOrder(c.sellers, c.qty, mine);
  const set = (v) => save({ mine: Math.round(Math.min(L.max, Math.max(L.min, v)) * 10) / 10 });
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk25-stage wk13v-col">
        <Book c={c} taken={r.filled} mine={r.filled < c.qty ? mine : null} />
      </div>
      <div className="wf-stepper" role="group" aria-label="Limit price">
        <span className="wf-stepper-label">Limit</span>
        <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="10 paise lower" disabled={mine <= L.min} onClick={() => set(mine - L.step)}>
          <PiMinusBold aria-hidden="true" />
        </motion.button>
        <strong>₹{mine.toFixed(2)}</strong>
        <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="10 paise higher" disabled={mine >= L.max} onClick={() => set(mine + L.step)}>
          <PiPlusBold aria-hidden="true" />
        </motion.button>
      </div>
      <p className="wf-out" aria-live="polite">
        {r.filled ? fill(c.texts.yours, { l: mine.toFixed(2), f: r.filled, avg: ` at an average of ₹${r.avg.toFixed(2)}` }) : fill(c.texts.none, { l: mine.toFixed(2) })}
      </p>
    </div>
  );
}
