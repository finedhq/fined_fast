// WinterArc Day 28 v2 Chapter 2 — "Short or long?", drawn and animated with
// motion.
//   2.1 a months dial: pick 5, 12 or 14 months and the hand springs across
//       the 12-month line (exactly 12 is still short-term);
//   2.2 after the guess, the same ₹10,000 gain sold at 8 or 14 months;
//   2.3 a ₹1.25 lakh bucket that fills with the year's gains and spills.
// Saved as state.clock = {months, sell, gains}. Gains made up*; rates real.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiMinusBold, PiPlusBold } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { equityTax, fill, inr, LTCG_LIMIT } from "./winterarcDays1630Math";

const pt = (m, r) => {
  const a = ((m / 24) * 360 - 90) * (Math.PI / 180);
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
};

function Dial({ months, reduce }) {
  const long = months > 12;
  return (
    <svg viewBox="0 0 200 200" className="wk28-dial" role="img" aria-label={`${months} months: ${long ? "long-term" : "short-term"}`}>
      <circle cx="100" cy="100" r="86" className="wk28-face" />
      <path d="M100 14 A86 86 0 0 1 100 186" className={`wk28-half is-short${long ? "" : " is-on"}`} />
      <path d="M100 186 A86 86 0 0 1 100 14" className={`wk28-half is-long${long ? " is-on" : ""}`} />
      {[0, 3, 6, 9, 12, 15, 18, 21].map((m) => {
        const [x, y] = pt(m, 66);
        return <text key={m} x={x} y={y + 4} textAnchor="middle" className="wk28-num">{m}</text>;
      })}
      <text x="134" y="104" textAnchor="middle" className="wk28-side">Short</text>
      <text x="66" y="104" textAnchor="middle" className="wk28-side">Long</text>
      <g transform="translate(100 100)">
        <motion.g initial={false} animate={{ rotate: (months / 24) * 360 }} transition={reduce ? NONE : SPRING}>
          <circle r="84" fill="none" />
          <line y2="-52" className="wk28-hand" />
        </motion.g>
        <circle r="7" className="wk28-hub" />
      </g>
    </svg>
  );
}

export default function HoldingClock({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.clock || {};
  const save = saver(onState, "clock");
  const reduce = useReducedMotion();
  const guessed = at === 1 && state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const months = at === 0 ? s.months ?? c.months[0] : s.sell ?? c.sellAt[0];
  const gains = s.gains ?? c.bucket.start;
  const spill = Math.max(0, gains - LTCG_LIMIT);
  let out;
  if (at === 0) out = months === 12 ? c.texts.edge : fill(months > 12 ? c.texts.long : c.texts.short, { m: months });
  else if (at === 1) out = !guessed ? c.texts.guess_first : months > 12 ? c.texts.long_out : c.texts.short_out;
  else out = spill ? fill(c.texts.over, { o: inr(spill), t: inr(equityTax(gains, 24)) }) : fill(c.texts.inside, { g: inr(gains) });
  // the bucket: 0…₹1.25 lakh fills its 110px of height
  const h = (Math.min(gains, LTCG_LIMIT) / LTCG_LIMIT) * 110;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk28-stage">
        {at < 2 ? (
          <div className="wk28-row">
            <Dial months={months} reduce={reduce} />
            {at === 1 && (
              <div className="wk28-sale" aria-live="polite">
                <span>Gain <b>{inr(c.gain)}</b></span>
                <span>Rate <b>{guessed ? (months > 12 ? "12.5%" : "20%") : "?"}</b></span>
                <span className="is-tax">Tax <b>{guessed ? <Num value={equityTax(c.gain, months)} format={(v) => inr(Math.round(v / 10) * 10)} /> : "?"}</b></span>
              </div>
            )}
          </div>
        ) : (
          <div className="wk28-row">
            <svg viewBox="0 0 220 170" className="wk28-bucket" role="img" aria-label={`${inr(gains)} of gains in a ₹1.25 lakh bucket${spill ? `, ${inr(spill)} spills over` : ""}`}>
              <defs>
                <clipPath id="wk28-clip"><path d="M46 34 H174 L160 148 H60 Z" /></clipPath>
              </defs>
              <g clipPath="url(#wk28-clip)">
                <motion.rect x="40" width="140" height="120" className="wk28-water" initial={false} animate={{ y: 148 - h }} transition={reduce ? NONE : SOFT} />
              </g>
              <path d="M46 34 L60 148 H160 L174 34" className="wk28-pail" />
              <line x1="38" x2="182" y1="38" y2="38" className="wk28-limit" />
              <text x="110" y="24" textAnchor="middle" className="wk28-num">₹1.25 lakh a year, tax-free</text>
              <AnimatePresence>
                {spill > 0 && (
                  <motion.g key="spill" initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
                    <path d="M174 36 q22 6 20 40 q-1 30 4 74" className="wk28-spill" />
                    <ellipse cx="196" cy="156" rx={8 + spill / 14000} ry="6" className="wk28-puddle" />
                  </motion.g>
                )}
              </AnimatePresence>
            </svg>
            <div className="wk28-sale" aria-live="polite">
              <span>Inside <b><Num value={gains - spill} format={(v) => inr(Math.round(v / 100) * 100)} /></b></span>
              <span>Over <b><Num value={spill} format={(v) => inr(Math.round(v / 100) * 100)} /></b></span>
              <span className="is-tax">Tax <b><Num value={equityTax(gains, 24)} format={(v) => inr(Math.round(v))} /></b></span>
            </div>
          </div>
        )}
      </div>
      {at === 0 && <Seg label="Months held" value={months} onPick={(v) => save({ months: v })} options={c.months.map((m) => ({ id: m, label: `${m} months` }))} />}
      {at === 1 && guessed && <Seg label="Sold after" value={months} onPick={(v) => save({ sell: v })} options={c.sellAt.map((m) => ({ id: m, label: `Sold at ${m} months` }))} />}
      {at === 2 && (
        <div className="wf-stepper" role="group" aria-label="Gains this tax year">
          <span className="wf-stepper-label">Gains</span>
          <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="₹50,000 less" disabled={gains <= c.bucket.min} onClick={() => save({ gains: gains - c.bucket.step })}>
            <PiMinusBold aria-hidden="true" />
          </motion.button>
          <strong>{inr(gains)}</strong>
          <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="₹50,000 more" disabled={gains >= c.bucket.max} onClick={() => save({ gains: gains + c.bucket.step })}>
            <PiPlusBold aria-hidden="true" />
          </motion.button>
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.p key={out} className={`wf-out${at === 2 && spill ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {out}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{c.foot}</p>
    </div>
  );
}
