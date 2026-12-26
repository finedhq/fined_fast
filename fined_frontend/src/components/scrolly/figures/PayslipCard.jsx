// WinterArc Day 27 v2 Chapter 2 — "Read the payslip", drawn and animated
// with motion.
//   2.1 a payslip: tap each earning and deduction line and its amount drops
//       in; the net pay rolls to ₹38,100;
//   2.2 "Payday": two ₹3,000 coins (Arjun's and his employer's) fly into the
//       EPF vault from Day 14, with a slice peeling off to the pension (EPS);
//   2.3 after the guess, the TDS line lights up at ₹0 with a tax jar.
// Saved as state.slip = {lines, paid}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiReceiptFill, PiVaultFill, PiBriefcaseFill, PiUserFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SPRING, useAfter } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inr } from "./winterarcDays1630Math";

export default function PayslipCard({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.slip || {};
  const save = saver(onState, "slip");
  const reduce = useReducedMotion();
  const [payKey, setPayKey] = useState(0);
  const landed = useAfter(payKey, 1300);
  const rows = [...c.earnings.map((r) => ({ ...r, kind: "earn" })), ...c.deductions.map((r) => ({ ...r, kind: "deduct" }))];
  const lines = at === 0 ? s.lines || [] : rows.map((r) => r.id);
  const net = rows.filter((r) => lines.includes(r.id)).reduce((t, r) => t + (r.kind === "earn" ? r.amount : -r.amount), 0);
  const guessed = at === 2 && state.guesses?.[steps?.[2]?.step_id] !== undefined;

  if (at === 1) {
    const done = landed || (!!s.paid && !payKey);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk27-stage">
          <svg viewBox="0 0 340 170" className="wk22-chart" role="img" aria-label="Arjun's and his employer's PF go into his EPF account">
            <g transform="translate(26 20)" className="wk27-who">
              <PiUserFill size={40} />
            </g>
            <text x="46" y="80" textAnchor="middle" className="wk10v-stop-label">Arjun ₹3,000</text>
            <g transform="translate(26 100)" className="wk27-who is-boss">
              <PiBriefcaseFill size={40} />
            </g>
            <text x="46" y="160" textAnchor="middle" className="wk10v-stop-label">Employer ₹3,000</text>
            <g transform="translate(244 50)" className="wk27-vault">
              <PiVaultFill size={70} />
            </g>
            <text x="279" y="140" textAnchor="middle" className="wk10v-stop-label">EPF (Day 14)</text>
            {payKey > 0 && !reduce && (
              <>
                <motion.g key={`a${payKey}`} initial={{ x: 70, y: 40 }} animate={{ x: [70, 180, 270], y: [40, 30, 86] }} transition={{ duration: 1.2, ease: "easeInOut" }}>
                  <circle r="12" className="wa-coin" />
                  <text y="4" textAnchor="middle" className="wa-coin-t" style={{ fontSize: 10 }}>₹</text>
                </motion.g>
                <motion.g key={`b${payKey}`} initial={{ x: 70, y: 120 }} animate={{ x: [70, 180, 270], y: [120, 130, 92] }} transition={{ duration: 1.2, ease: "easeInOut", delay: 0.15 }}>
                  <circle r="12" className="wa-coin" />
                  <text y="4" textAnchor="middle" className="wa-coin-t" style={{ fontSize: 10 }}>₹</text>
                </motion.g>
              </>
            )}
            <AnimatePresence>
              {done && (
                <motion.g key="eps" initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : SPRING}>
                  <rect x="196" y="18" width="136" height="22" rx="11" className="wk16-tag" />
                  <text x="264" y="33" textAnchor="middle" className="wk18-tag-t">₹6,000 a month</text>
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={payKey > 0 && !landed}
          onClick={() => {
            setPayKey((k) => k + 1);
            save({ paid: true });
          }}
        >
          {s.paid ? c.texts.again : c.texts.payday}
        </motion.button>
        {done && <p className="wf-out" aria-live="polite">{c.texts.paid}</p>}
      </div>
    );
  }

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk27-stage wk13v-col">
        <div className="wk25-note">
          <div className="wk25-note-head">
            <span>
              <PiReceiptFill aria-hidden="true" /> Payslip · month 1*
            </span>
            <b>Arjun</b>
          </div>
          {rows.map((r) => {
            const on = lines.includes(r.id);
            const lit = at === 2 && r.id === "tds" && guessed;
            return (
              <motion.button
                key={r.id}
                type="button"
                className={`wk25-line${on ? " is-on" : ""}${r.kind === "earn" ? " is-earn" : ""}${lit ? " is-lit" : ""}`}
                aria-pressed={on}
                disabled={at !== 0}
                whileTap={{ scale: 0.98 }}
                animate={lit && !reduce ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, repeat: lit ? 2 : 0 }}
                onClick={() => !on && save({ lines: [...lines, r.id] })}
              >
                <span>{r.label}</span>
                <AnimatePresence>
                  {on ? (
                    <motion.b key="v" initial={reduce ? false : { y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
                      {r.amount ? (r.kind === "earn" ? "+" : "−") : ""}
                      {inr(r.amount)}
                    </motion.b>
                  ) : (
                    <small key="t">Tap</small>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
          <div className="wk25-note-head is-total is-net">
            <span>Net pay</span>
            <b>
              <Num value={net} format={(v) => inr(Math.round(v))} />
            </b>
          </div>
        </div>
      </div>
      <p className="wf-out" aria-live="polite">{at === 2 ? (guessed ? c.texts.tds_out : c.texts.guess_first) : lines.length === rows.length ? c.texts.net : c.texts.tap}</p>
    </div>
  );
}
