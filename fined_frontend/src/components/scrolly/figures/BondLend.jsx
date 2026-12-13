// WinterArc Day 13 v2 Chapter 1 — "Be the lender", drawn and animated with
// motion.
//   1.1 "Lend ₹10,000": Arjun's coin arcs to the government and a bond
//       certificate (face value, coupon, maturity) flies back and unfolds;
//   1.2 "Play 5 years": a coin pops out at each year on a timeline, the
//       coupon counter rolls to ₹3,500, then the big ₹10,000 coin returns;
//   1.3 after the guess, "Compare the two": the government's and Volt
//       Scooters'* certificates, their yearly coupon bars spring to ₹700 and
//       ₹1,100, and a warning sign wobbles on Volt's;
//   1.4 the rating ladder: tap a rung and its coupon bar springs out.
// Saved as state.lend = {lent, played, compared, rung}. Terms made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiCoinsFill, PiLightningFill, PiPlayFill, PiScrollFill, PiStudentFill, PiWarningFill } from "react-icons/pi";
import { Coin, Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr } from "./winterarcDays815Math";

function Cert({ x, y, c, coupon, who, warn, runKey }) {
  const reduce = useReducedMotion();
  return (
    <motion.g key={`cert-${runKey}`} initial={reduce ? false : { opacity: 0, scale: 0.3, x: -60 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.7 }}>
      <rect x={x} y={y} width="118" height="78" rx="8" className="wk13v-cert" />
      <rect x={x + 4} y={y + 4} width="110" height="70" rx="6" className="wk13v-cert-in" />
      <text x={x + 59} y={y + 18} textAnchor="middle" className="wk13v-cert-h">
        {who}
      </text>
      {[
        [c.texts.face, inr(c.face)],
        [c.texts.coupon, `${coupon}%`],
        [c.texts.maturity, `${c.years} years`],
      ].map(([k, v], i) => (
        <g key={k}>
          <text x={x + 12} y={y + 36 + i * 14} className="wk13v-cert-k">{k}</text>
          <text x={x + 106} y={y + 36 + i * 14} textAnchor="end" className="wk13v-cert-v">{v}</text>
        </g>
      ))}
      {warn && (
        <motion.g animate={reduce ? undefined : { rotate: [0, -12, 12, -6, 0] }} transition={{ duration: 0.6, delay: 1.2, repeat: 1 }}>
          <circle cx={x + 112} cy={y + 4} r="11" className="wk13v-warn" />
          <g transform={`translate(${x + 104} ${y - 4})`} className="wk13v-warn-icon">
            <PiWarningFill size={16} />
          </g>
        </motion.g>
      )}
    </motion.g>
  );
}

function Lend({ c, s, save }) {
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const lent = runKey > 0 || !!s.lent;
  return (
    <>
      <div className="wk10v-stage wk13v-stage">
        <svg className="wk13v-svg" viewBox="0 0 320 190" role="img" aria-label="Arjun lends ₹10,000 to the government and gets a bond: face value ₹10,000, coupon 7%, 5 years">
          <circle cx="40" cy="70" r="24" className="wk13v-arjun" />
          <g transform="translate(25 55)" className="wk13v-arjun-icon">
            <PiStudentFill size={30} />
          </g>
          <text x="40" y="110" textAnchor="middle" className="wk13v-label">Arjun</text>
          <circle cx="280" cy="70" r="26" className="wk13v-gov" />
          <g transform="translate(264 54)" className="wk13v-gov-icon">
            <PiBankFill size={32} />
          </g>
          <text x="280" y="112" textAnchor="middle" className="wk13v-label">{c.texts.gov}</text>
          {runKey > 0 && !reduce && (
            <motion.g key={`coin-${runKey}`} initial={{ x: 40, y: 70 }} animate={{ x: [40, 160, 280], y: [70, 14, 70], opacity: [1, 1, 0] }} transition={{ duration: 0.8, ease: "easeInOut" }}>
              <Coin r={12} label="₹" />
            </motion.g>
          )}
          {lent && <Cert x={101} y={102} c={c} coupon={c.coupon} who="Government bond*" runKey={runKey} />}
        </svg>
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ lent: true });
        }}
      >
        <PiCoinsFill aria-hidden="true" /> {lent ? c.texts.again : c.texts.lend}
      </motion.button>
      {lent && (
        <motion.p className="wf-out" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 1.1 }}>
          {c.texts.lent}
        </motion.p>
      )}
    </>
  );
}

function Years({ c, s, save }) {
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const n = useTicker(c.years, 520, runKey, !!s.played);
  const yearly = (c.face * c.coupon) / 100;
  const x = (k) => 40 + k * 56;
  return (
    <>
      <div className="wk10v-stage wk13v-stage">
        <svg className="wk13v-svg" viewBox="0 0 320 150" role="img" aria-label={`${n} of 5 years paid: ${inr(n * yearly)} in coupons`}>
          <line x1="20" x2="300" y1="110" y2="110" className="wk13v-time" />
          {Array.from({ length: c.years }, (_, k) => (
            <g key={k}>
              <circle cx={x(k)} cy="110" r="5" className={`wk13v-tick${k < n ? " is-on" : ""}`} />
              <text x={x(k)} y="132" textAnchor="middle" className="wk13v-label">Y{k + 1}</text>
              <AnimatePresence>
                {k < n && (
                  <motion.g key={`c-${runKey}-${k}`} initial={reduce ? false : { y: 40, opacity: 0, scale: 0.4 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={reduce ? NONE : SPRING}>
                    <g transform={`translate(${x(k)} 80)`}>
                      <Coin r={13} label="700" />
                    </g>
                  </motion.g>
                )}
              </AnimatePresence>
            </g>
          ))}
          <AnimatePresence>
            {n >= c.years && (
              <motion.g key={`big-${runKey}`} initial={reduce ? false : { y: -40, opacity: 0, scale: 0.5 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 }}>
                <g transform={`translate(${x(c.years - 1)} 36)`}>
                  <Coin r={22} label="10k" />
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>
      <div className="wk13v-stats" aria-live="polite">
        <div>
          <small>{c.texts.coupons}</small>
          <strong>
            <Num value={n * yearly} format={inr} />
          </strong>
        </div>
        <div>
          <small>{c.texts.back}</small>
          <strong>
            <Num value={n >= c.years ? c.face : 0} format={inr} />
          </strong>
        </div>
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ played: true });
        }}
      >
        <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
      </motion.button>
      {n >= c.years && <p className="wf-out">{c.texts.played}</p>}
    </>
  );
}

function Compare({ c, s, save, guessed }) {
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const done = runKey > 0 || !!s.compared;
  const rows = [
    { id: "gov", label: "Government*", coupon: c.coupon, Icon: PiBankFill },
    { id: "volt", label: c.rival.name, coupon: c.rival.coupon, Icon: PiLightningFill },
  ];
  return (
    <>
      <div className="wk10v-stage wk13v-stage">
        <svg className="wk13v-svg" viewBox="0 0 320 120" role="img" aria-label="Two bonds: government 7%, Volt Scooters 11%">
          <Cert x={20} y={20} c={c} coupon={c.coupon} who="Government*" runKey={0} />
          <Cert x={182} y={20} c={c} coupon={c.rival.coupon} who={c.rival.name} warn={done} runKey={0} />
        </svg>
      </div>
      <div className="wk13v-bars">
        {rows.map((r, i) => (
          <div key={r.id} className={`wk13v-bar-row is-${r.id}`}>
            <small>
              <r.Icon aria-hidden="true" /> {r.label}
            </small>
            <div className="wk13v-bar">
              <motion.span initial={false} animate={{ width: done ? `${(r.coupon / 12) * 100}%` : "0%" }} transition={reduce ? NONE : { ...SOFT, delay: done ? 0.2 + i * 0.25 : 0 }} />
            </div>
            <strong>{done ? `${inr((c.face * r.coupon) / 100)}/yr` : "–"}</strong>
          </div>
        ))}
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={!guessed}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ compared: true });
        }}
      >
        <PiScrollFill aria-hidden="true" /> {c.texts.compare}
      </motion.button>
      <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : done ? c.texts.compared : ""}</p>
    </>
  );
}

function Ladder({ c, s, save }) {
  const reduce = useReducedMotion();
  const r = c.ladder.find((x) => x.id === s.rung);
  return (
    <>
      <div className="wk13v-ladder" role="group" aria-label="Rating ladder">
        {c.ladder.map((x, i) => {
          const on = s.rung === x.id;
          return (
            <motion.button key={x.id} type="button" aria-pressed={on} className={`wk13v-rung${on ? " is-on" : ""}${x.coupon === null ? " is-d" : ""}`} onClick={() => save({ rung: x.id })} whileTap={{ scale: 0.97 }} initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.05 }}>
              <span className="wk13v-grade">{x.id}</span>
              <span className="wk13v-rung-track">
                <motion.span initial={false} animate={{ width: on && x.coupon ? `${(x.coupon / 15) * 100}%` : "0%" }} transition={reduce ? NONE : SOFT} />
              </span>
              <span className="wk13v-rung-val">{on ? (x.coupon ? `${x.coupon}%*` : "—") : ""}</span>
            </motion.button>
          );
        })}
      </div>
      <p className="wf-out" aria-live="polite">
        {!r ? c.texts.tap : r.coupon === null ? c.texts.default : fill(c.texts.offers, { r: r.id, c: `${r.coupon}%` })}
        {r?.note && r.coupon !== null ? ` ${r.note}.` : ""}
      </p>
      <p className="wf-foot">{c.texts.foot}</p>
    </>
  );
}

export default function BondLend({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.lend || {};
  const save = saver(onState, "lend");
  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && <Lend c={c} s={s} save={save} />}
      {at === 1 && <Years c={c} s={s} save={save} />}
      {at === 2 && <Compare c={c} s={s} save={save} guessed={guessed} />}
      {at === 3 && <Ladder c={c} s={s} save={save} />}
    </div>
  );
}
