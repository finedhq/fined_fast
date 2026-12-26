// WinterArc Day 27 v2 Chapter 3 — "Salary-day autopilot", drawn and
// animated with motion.
//   3.1 Spend first / Save first: ₹38,100 pours into four jars and each jar's
//       bar springs to its share;
//   3.2 the reader sends 0, 50 or 100% of a ₹5,000 raise to the SIP and a
//       ten-year counter rolls to what it grows to at 10%*;
//   3.3 "Race to 60": two climbers' pots grow year by year (from 22 and 32)
//       and end at about ₹2.6 crore vs ₹92 lakh.
// Saved as state.auto = {plan, share, raced}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiFlagCheckeredFill, PiPiggyBankFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, inrBig } from "./winterarcDays1630Math";
import { monthlyPot } from "./winterarcDays815Math";

export default function SalaryDay({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.auto || {};
  const save = saver(onState, "auto");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const years = c.end - c.climbers[0].age;
  const p = useTicker(years, 70, runKey, !!s.raced);
  const fade = (key, text, warn) => (
    <AnimatePresence mode="wait">
      <motion.p key={key} className={`wf-out${warn ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
        {text}
      </motion.p>
    </AnimatePresence>
  );

  if (at === 0) {
    const plan = s.plan || "spend";
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk27-stage wk13v-col">
          {c.plans[plan].map((j, i) => (
            <motion.div key={j.id} className={`wk27-jarrow is-${j.id}`} layout={!reduce} transition={reduce ? NONE : SPRING}>
              <span>
                {i + 1}. {j.label}
              </span>
              <div className="wk27-track">
                <motion.i initial={false} animate={{ width: `${(j.amount / c.salary) * 100}%` }} transition={reduce ? NONE : { ...SOFT, delay: i * 0.12 }} />
              </div>
              <b><Num value={j.amount} format={(v) => inr(Math.round(v))} /></b>
            </motion.div>
          ))}
        </div>
        <Seg label="Order" value={plan} onPick={(v) => save({ plan: v })} options={[{ id: "spend", label: c.texts.spend }, { id: "save", label: c.texts.save }]} />
        {fade(plan, plan === "save" ? c.texts.save_out : c.texts.spend_out, plan === "spend")}
      </div>
    );
  }

  if (at === 1) {
    const share = s.share ?? 50;
    const m = (c.raise * share) / 100;
    const v = monthlyPot({ monthly: m, rate: c.rate, payMonths: 120, totalMonths: 120 });
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk27-stage">
          <div className="wk27-bonus">
            <motion.div className="wk27-pig" initial={false} animate={{ scale: 0.7 + (share / 100) * 0.6 }} transition={reduce ? NONE : SPRING}>
              <PiPiggyBankFill aria-hidden="true" />
            </motion.div>
            <div className="wk26-amts">
              <span className="is-equity">
                To SIP <b>{inr(m)}/month</b>
              </span>
              <span className="is-debt">
                To spending <b>{inr(c.raise - m)}/month</b>
              </span>
              <span>
                In 10 years* <b><Num value={v} format={(x) => inrBig(Math.round(x))} /></b>
              </span>
            </div>
          </div>
        </div>
        <Seg label="Share of the raise to the SIP" value={share} onPick={(x) => save({ share: x })} options={c.shares.map((x) => ({ id: x, label: `${x}% to SIP` }))} />
        {fade(share, share ? fill(c.texts.raise_out, { m: inr(m), v: inrBig(Math.round(v)) }) : c.texts.zero, !share)}
      </div>
    );
  }

  const shown = runKey ? p : s.raced ? years : 0;
  const pots = c.climbers.map((cl) => {
    const startOffset = cl.age - c.climbers[0].age;
    const yrs = Math.max(0, shown - startOffset);
    return { ...cl, v: yrs ? monthlyPot({ monthly: c.monthly, rate: c.rate, payMonths: yrs * 12, totalMonths: yrs * 12 }) : 0 };
  });
  const max = monthlyPot({ monthly: c.monthly, rate: c.rate, payMonths: years * 12, totalMonths: years * 12 });
  const done = shown === years;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk27-stage wk13v-col">
        <div className="wk27-age">Age {c.climbers[0].age + shown}</div>
        {pots.map((pt) => (
          <div key={pt.id} className={`wk27-offer is-${pt.id}`}>
            <span>{pt.label}</span>
            <div className="wk27-track">
              <motion.i className="is-fixed" initial={false} animate={{ width: `${(pt.v / max) * 100}%` }} transition={reduce ? NONE : { duration: 0.12 }} />
            </div>
            <b><Num value={pt.v} format={(x) => inrBig(Math.round(x))} /></b>
          </div>
        ))}
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={runKey > 0 && p < years}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ raced: true });
        }}
      >
        <PiFlagCheckeredFill aria-hidden="true" /> {s.raced ? c.texts.again : c.texts.race}
      </motion.button>
      {done && fade("r", fill(c.texts.raced, { a: inrBig(Math.round(pots[0].v)), b: inrBig(Math.round(pots[1].v)) }))}
    </div>
  );
}
