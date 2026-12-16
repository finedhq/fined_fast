// WinterArc Day 13 v2 Chapter 2 — "The seesaw", drawn and animated with
// motion. A plank on a pivot: the market rate sits on the left end, the
// bond's price on the right; the plank tips on a spring as they move.
//   2.1 after the guess, "Raise rates to 8%": the rate end lifts, the price
//       end sinks and the price tag rolls ₹10,000 → ₹9,601;
//   2.2 slide the asking price: the buyer's yield is worked out live, and
//       each of five buyers nods (springs up with a tick) once the yield
//       reaches what they want;
//   2.3 pick 1 / 5 / 10 years and a 6 / 7 / 8% rate: the plank and the price
//       move, more for longer bonds.
// Saved as state.seesaw = {raised, ask, len, rate}. Rates made up.
import { motion, useReducedMotion } from "motion/react";
import { PiCheckBold, PiTrendUpBold, PiUserFill, PiXBold } from "react-icons/pi";
import { Seg } from "./WaKit";
import { Num } from "./waArt";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { bondPrice, bondYield, fill, inr } from "./winterarcDays815Math";

function Seesaw({ rate, price, face }) {
  const reduce = useReducedMotion();
  const tilt = Math.max(-14, Math.min(14, ((face - price) / face) * 160));
  return (
    <svg className="wk13v-svg" viewBox="0 0 320 170" role="img" aria-label={`Market rate ${rate}%, bond price ${inr(price)}`}>
      <path d="M 145 150 L 160 112 L 175 150 Z" className="wk13v-pivot" />
      <line x1="40" x2="280" y1="156" y2="156" className="wk13v-ground" />
      <g transform="translate(160 110)">
        <motion.g initial={false} animate={{ rotate: tilt }} transition={reduce ? NONE : { type: "spring", stiffness: 90, damping: 9 }}>
          <circle r="140" fill="none" stroke="none" />
          <rect x="-130" y="-5" width="260" height="10" rx="5" className="wk13v-plank" />
          <g transform="translate(-104 -30)">
            <circle r="24" className="wk13v-rate" />
            <text y="-3" textAnchor="middle" className="wk13v-ball-k">rate</text>
            <text y="12" textAnchor="middle" className="wk13v-ball-v">{rate}%</text>
          </g>
          <g transform="translate(70 -38)">
            <rect width="62" height="32" rx="8" className="wk13v-price" />
            <text x="31" y="13" textAnchor="middle" className="wk13v-ball-k">price</text>
            <text x="31" y="27" textAnchor="middle" className="wk13v-ball-v">{inr(Math.round(price))}</text>
          </g>
        </motion.g>
      </g>
    </svg>
  );
}

function Sell({ c, s, save }) {
  const reduce = useReducedMotion();
  const ask = s.ask ?? c.ask.start;
  const y = bondYield({ face: c.face, coupon: c.coupon, years: c.years, price: ask });
  const yes = c.buyers.filter((b) => y >= b - 1e-6).length;
  return (
    <>
      <div className="wk10v-stage wk13v-stage">
        <div className="wk13v-buyers" aria-live="polite">
          {c.buyers.map((b, i) => {
            const ok = y >= b - 1e-6;
            return (
              <motion.div key={i} className={`wk13v-buyer${ok ? " is-yes" : ""}`} initial={false} animate={{ y: ok ? -8 : 0 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.04 }}>
                <PiUserFill aria-hidden="true" />
                <motion.span key={`${ok}`} className="wk13v-nod" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
                  {ok ? <PiCheckBold aria-label="yes" /> : <PiXBold aria-label="no" />}
                </motion.span>
                <small>wants {b}%</small>
              </motion.div>
            );
          })}
        </div>
      </div>
      <label className="wk13v-slider">
        <span>
          {c.texts.ask}: <strong>{inr(ask)}</strong>
        </span>
        <input type="range" min={c.ask.min} max={c.ask.max} step={c.ask.step} value={ask} onChange={(e) => save({ ask: Number(e.target.value) })} />
      </label>
      <div className="wk13v-stats">
        <div>
          <small>{c.texts.yield}</small>
          <strong>
            <Num value={y} format={(v) => `${v.toFixed(2)}%`} />
          </strong>
        </div>
        <div>
          <small>New bond pays</small>
          <strong>{c.newRate}%</strong>
        </div>
      </div>
      <motion.p key={yes} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
        {fill(c.texts.yes, { n: yes })} {yes >= 3 ? c.texts.sold : yes === 0 ? c.texts.none : ""}
      </motion.p>
    </>
  );
}

export default function RateSeesaw({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.seesaw || {};
  const save = saver(onState, "seesaw");
  const reduce = useReducedMotion();
  const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;

  if (at === 1) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <Sell c={c} s={s} save={save} />
      </div>
    );
  }

  const len = at === 2 ? (s.len ?? c.years) : c.years;
  const rate = at === 2 ? (s.rate ?? c.newRate) : s.raised ? c.newRate : c.coupon;
  const price = bondPrice({ face: c.face, coupon: c.coupon, years: len, yieldPct: rate });
  const r = Math.round(price);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk13v-stage">
        <Seesaw rate={rate} price={price} face={c.face} />
      </div>
      <div className="wk13v-stats" aria-live="polite">
        <div>
          <small>{c.texts.rate}</small>
          <strong>{rate}%</strong>
        </div>
        <motion.div key={r} className={r < c.face ? "is-down" : r > c.face ? "is-up" : ""} initial={reduce ? false : { scale: 1.08 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
          <small>{c.texts.price}</small>
          <strong>
            <Num value={price} format={(v) => inr(Math.round(v))} />
          </strong>
        </motion.div>
      </div>
      {at === 0 && (
        <>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!guessed} onClick={() => save({ raised: !s.raised })}>
            <PiTrendUpBold aria-hidden="true" /> {s.raised ? c.texts.lower : c.texts.raise}
          </motion.button>
          <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : s.raised ? c.texts.raised : ""}</p>
        </>
      )}
      {at === 2 && (
        <>
          <Seg label="Years left" value={len} onPick={(v) => save({ len: v })} options={c.lengths.map((n) => ({ id: n, label: fill(c.texts.years, { n }) }))} />
          <Seg label="Market rate" value={rate} onPick={(v) => save({ rate: v })} options={c.rates.map((v) => ({ id: v, label: `${v}%` }))} />
          <motion.p key={`${len}-${rate}`} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
            {r > c.face ? c.texts.up : r < c.face ? c.texts.down : c.texts.par} {c.texts.hold}
          </motion.p>
        </>
      )}
    </div>
  );
}
