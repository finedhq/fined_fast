// WinterArc Day 28 v2 Chapter 3 — "Different jars, different tax", drawn and
// animated with motion.
//   3.1 five jars that flip to show how each one is taxed;
//   3.2 the reader puts his mum's three sales in this tax year or the next;
//       two year pots fill against the ₹1.25 lakh line and the tax rolls;
//   3.3 a pre-sale checklist: four questions that spring open on tap.
// Saved as state.jars = {flipped, when, checks}. Gains made up*; rates real.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiCaretDownBold, PiChartLineUpBold, PiCheckCircleFill, PiCoinsFill, PiFileTextFill, PiVaultFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, LTCG_LIMIT, planTax } from "./winterarcDays1630Math";

const ICON = { bank: PiBankFill, file: PiFileTextFill, chart: PiChartLineUpBold, coins: PiCoinsFill, vault: PiVaultFill };

export default function TaxJars({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.jars || {};
  const save = saver(onState, "jars");
  const reduce = useReducedMotion();
  const flipped = s.flipped || [];
  const checks = s.checks || [];
  const when = s.when || {};
  const plan = planTax(c.sales, when);
  const toggle = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  let out;
  if (at === 0) out = flipped.length === c.jars.length ? c.texts.flipped : c.texts.flip;
  else if (at === 1) out = plan.spill ? fill(c.texts.spill, { o: inr(plan.spill) }) : c.texts.fits;
  else out = checks.length === c.checks.length ? c.texts.checked : c.texts.check;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk28-stage">
        {at === 0 && (
          <div className="wk28-jars">
            {c.jars.map((j) => {
              const on = flipped.includes(j.id);
              const Icon = ICON[j.icon];
              return (
                <motion.button key={j.id} type="button" className={`wk28-jar is-${j.id}${on ? " is-on" : ""}`} aria-pressed={on} whileTap={{ scale: 0.96 }} onClick={() => save({ flipped: toggle(flipped, j.id) })}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={on ? "b" : "f"} initial={reduce ? false : { rotateY: 90 }} animate={{ rotateY: 0 }} exit={reduce ? undefined : { rotateY: -90, transition: { duration: 0.12 } }} transition={reduce ? NONE : SPRING}>
                      {on ? null : <Icon aria-hidden="true" />}
                      <b>{j.label}</b>
                      {on && <small>{j.back}</small>}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        )}
        {at === 1 && (
          <>
            <div className="wk28-years">
              {plan.years.map((g, i) => (
                <div key={i} className="wk28-year">
                  <small>{i ? c.texts.next : c.texts.now}</small>
                  <div className="wk28-pot">
                    <motion.i className={g > LTCG_LIMIT ? "is-over" : ""} initial={false} animate={{ height: `${(g / 170000) * 100}%` }} transition={reduce ? NONE : SOFT} />
                    <em style={{ bottom: `${(LTCG_LIMIT / 170000) * 100}%` }}>₹1.25L</em>
                  </div>
                  <b><Num value={g} format={(v) => inr(Math.round(v / 1000) * 1000)} /></b>
                </div>
              ))}
              <div className="wk28-sale" aria-live="polite">
                <span className="is-tax">Total tax <b><Num value={plan.tax} format={(v) => inr(Math.round(v))} /></b></span>
              </div>
            </div>
            {c.sales.map((x) => (
              <div key={x.id} className="wk28-pick">
                <span>{x.label} <b>+{inr(x.gain)}</b></span>
                <Seg label={x.label} value={when[x.id] || "now"} onPick={(v) => save({ when: { ...when, [x.id]: v } })} options={[{ id: "now", label: c.texts.now }, { id: "next", label: c.texts.next }]} />
              </div>
            ))}
          </>
        )}
        {at === 2 && (
          <div className="wk28-checks">
            {c.checks.map((q) => {
              const on = checks.includes(q.id);
              return (
                <motion.button key={q.id} type="button" layout={!reduce} className={`wk28-check${on ? " is-on" : ""}`} aria-expanded={on} whileTap={{ scale: 0.98 }} transition={reduce ? NONE : SPRING} onClick={() => save({ checks: toggle(checks, q.id) })}>
                  <span>{q.label}{on ? <PiCheckCircleFill aria-hidden="true" /> : <PiCaretDownBold aria-hidden="true" />}</span>
                  {on && <motion.small initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : SPRING}>{q.answer}</motion.small>}
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={out} className={`wf-out${at === 1 && plan.spill ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {out}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{c.foot}</p>
    </div>
  );
}
