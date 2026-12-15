// WinterArc Day 16 v2 Chapter 3 — "What does it owe?", drawn and animated
// with motion.
//   3.1 Kulhad's shop and its cash pile beside a bank; "Borrow" flies ten
//       coins from the bank to the pile, a chain with a "₹10 crore owed" tag
//       links the two, new outlets pop up and an interest meter starts;
//   3.2 two companies side by side (Kulhad with a loan, a rival without);
//       the Normal / Bad year switch springs each bar to its new height,
//       with the bank's slice drawn in red and unchanged;
//   3.3 the reader picks four of eight checks, then "Compare with Arjun's"
//       stamps each pick as kept, crowd or tomorrow's question. No marks.
// Saved as state.debt = {borrowed, bad, picks, compared}. Numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiCheckCircleFill, PiInfoFill, PiStorefrontFill, PiUsersThreeFill } from "react-icons/pi";
import { Num, ShopArt } from "./waArt";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { afterInterest, fill, matches } from "./winterarcDays1630Math";

function Borrow({ c, borrowed, runKey }) {
  const reduce = useReducedMotion();
  const cash = borrowed ? c.cash + c.loan : c.cash;
  return (
    <svg viewBox="0 0 340 190" className="wk16-svg" role="img" aria-label={borrowed ? `Kulhad borrowed ₹${c.loan} crore and owes the bank` : `Kulhad has ₹${c.cash} crore in cash`}>
      <defs>
        <symbol id="wk16-shop2" viewBox="0 0 200 200">
          <ShopArt />
        </symbol>
      </defs>
      <use href="#wk16-shop2" x="10" y="20" width="100" height="100" />
      {Array.from({ length: cash }, (_, i) => (
        <motion.ellipse
          key={`c${i}`}
          cx={128}
          cy={150 - i * 6}
          rx="18"
          ry="5"
          className="wk16-stack"
          initial={reduce || i < c.cash ? false : { opacity: 0, x: 140, y: -60 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={reduce ? NONE : { ...SPRING, delay: 0.3 + (i - c.cash) * 0.08 }}
        />
      ))}
      <text x="128" y="174" textAnchor="middle" className="wk16-col-l">Cash ₹{cash} crore</text>
      <g transform="translate(262 40)" className="wk16-bank">
        <PiBankFill size={56} />
      </g>
      <text x="290" y="112" textAnchor="middle" className="wk16-col-l">Bank</text>
      <AnimatePresence>
        {borrowed && (
          <motion.g key={`chain${runKey}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 1 }}>
            <motion.path d="M150 70 Q210 40 262 66" className="wk16-chain" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.7, delay: 1 }} />
            <g transform="translate(166 18)">
              <rect width="94" height="22" rx="11" className="wk16-owe" />
              <text x="47" y="15" textAnchor="middle" className="wk16-owe-t">Owes ₹{c.loan} crore</text>
            </g>
          </motion.g>
        )}
      </AnimatePresence>
      {borrowed &&
        [0, 1, 2, 3].map((i) => (
          <motion.g
            key={`o${runKey}-${i}`}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={reduce ? NONE : { ...SPRING, delay: 1.4 + i * 0.1 }}
            style={{ transformOrigin: `${24 + i * 24}px 140px` }}
          >
            <g transform={`translate(${14 + i * 24} 128)`} className="wk16-outlet">
              <PiStorefrontFill size={20} />
            </g>
          </motion.g>
        ))}
    </svg>
  );
}

function YearBars({ c, bad }) {
  const reduce = useReducedMotion();
  const k = afterInterest(c.year, bad);
  const rival = afterInterest({ ...c.year, interest: 0 }, bad);
  const H = 120;
  const max = 5;
  const h = (v) => (v / max) * H;
  const cols = [
    { id: "k", label: "Kulhad (loan)", r: k },
    { id: "r", label: "Rival (no loan)", r: rival },
  ];
  return (
    <svg viewBox="0 0 340 180" className="wk16-svg" role="img" aria-label={cols.map((x) => `${x.label}: ₹${x.r.left} crore left`).join("; ")}>
      <line x1="10" x2="330" y1={H + 20} y2={H + 20} className="wk16-zero" />
      {cols.map((x, i) => {
        const cx = 60 + i * 150;
        return (
          <g key={x.id}>
            <motion.rect x={cx} width="70" rx="6" className="wk16-bar is-profit" initial={false} animate={{ height: h(x.r.left), y: H + 20 - h(x.r.left) }} transition={reduce ? NONE : SPRING} />
            {x.r.interest > 0 && (
              <motion.rect x={cx} width="70" height={h(x.r.interest)} rx="6" className="wk16-bar is-bank" initial={false} animate={{ y: H + 20 - h(x.r.left) - h(x.r.interest) }} transition={reduce ? NONE : SPRING} />
            )}
            <motion.text x={cx + 35} textAnchor="middle" className="wk16-bar-v is-profit" initial={false} animate={{ y: H + 14 - h(x.r.left) - h(x.r.interest) }} transition={reduce ? NONE : SPRING}>
              ₹{x.r.left} left
            </motion.text>
            {x.r.interest > 0 && (
              <motion.text x={cx + 35} textAnchor="middle" className="wk16-bank-t" initial={false} animate={{ y: H + 24 - h(x.r.left) - h(x.r.interest) / 2 }} transition={reduce ? NONE : SPRING}>
                Bank ₹{x.r.interest}
              </motion.text>
            )}
            <text x={cx + 35} y={H + 36} textAnchor="middle" className="wk16-col-l">{x.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Checklist({ c, picks, compared, onToggle }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk16-checks">
      {c.checks.map((x, i) => {
        const on = picks.includes(x.id);
        const verdict = compared && on ? (x.keep ? "keep" : x.id === "cheap" ? "later" : "crowd") : compared && x.keep ? "missed" : "";
        return (
          <motion.button
            key={x.id}
            type="button"
            className={`wk16-check${on ? " is-on" : ""}${verdict ? ` is-${verdict}` : ""}`}
            aria-pressed={on}
            disabled={compared}
            onClick={() => onToggle(x.id)}
            whileTap={{ scale: 0.97 }}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduce ? NONE : { ...SPRING, delay: i * 0.04 }}
          >
            <span>{x.label}</span>
            <AnimatePresence>
              {verdict && (
                <motion.i key={verdict} initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.1 + i * 0.05 }}>
                  {verdict === "keep" || verdict === "missed" ? <PiCheckCircleFill aria-label={verdict === "keep" ? "on Arjun's list" : "on Arjun's list, not picked"} /> : verdict === "later" ? <PiInfoFill aria-label="tomorrow's question" /> : <PiUsersThreeFill aria-label="about the crowd" />}
                </motion.i>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
  );
}

export default function LoanChain({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.debt || {};
  const save = saver(onState, "debt");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const picks = s.picks || [];

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk16-stage">
          <Borrow c={c} borrowed={!!s.borrowed} runKey={runKey} />
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>New outlets</small>
            <strong><Num value={s.borrowed ? c.newOutlets : 0} format={(v) => String(Math.round(v))} /></strong>
          </div>
          <div className="wk10v-stat is-bank">
            <small>Interest a year</small>
            <strong><Num value={s.borrowed ? (c.loan * c.rate) / 100 : 0} format={(v) => `₹${v.toFixed(1).replace(/\.0$/, "")} crore`} /></strong>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ borrowed: true });
          }}
        >
          <PiBankFill aria-hidden="true" /> {s.borrowed ? c.texts.again : c.texts.borrow}
        </motion.button>
        {s.borrowed && <p className="wf-out">{c.texts.borrowed}</p>}
      </div>
    );
  }

  if (at === 1) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk16-stage">
          <YearBars c={c} bad={!!s.bad} />
        </div>
        <div className="wf-seg" role="group" aria-label="Which year">
          {[
            { id: false, label: c.texts.good },
            { id: true, label: c.texts.bad },
          ].map((o) => (
            <motion.button key={String(o.id)} type="button" whileTap={{ scale: 0.97 }} className={`wf-seg-btn${!!s.bad === o.id ? " is-on" : ""}`} aria-pressed={!!s.bad === o.id} onClick={() => save({ bad: o.id })}>
              {o.label}
            </motion.button>
          ))}
        </div>
        <p className={`wf-out${s.bad ? " is-warn" : ""}`} aria-live="polite">
          {s.bad ? c.texts.bad_out : c.texts.normal_out}
        </p>
      </div>
    );
  }

  const left = c.pickMax - picks.length;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk16-stage wk13v-col">
        <Checklist
          c={c}
          picks={picks}
          compared={!!s.compared}
          onToggle={(id) => {
            if (picks.includes(id)) save({ picks: picks.filter((p) => p !== id) });
            else if (picks.length < c.pickMax) save({ picks: [...picks, id] });
          }}
        />
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={!s.compared && left > 0}
        onClick={() => save(s.compared ? { compared: false, picks: [] } : { compared: true })}
      >
        {s.compared ? c.texts.reset : c.texts.compare}
      </motion.button>
      <AnimatePresence mode="wait">
        <motion.p key={s.compared ? "c" : left} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
          {s.compared
            ? `${fill(c.texts.score, { n: matches(picks, c.checks.filter((x) => x.keep).map((x) => x.id)) })} ${c.checks.filter((x) => picks.includes(x.id) && x.note).map((x) => x.note).filter((v, i, a) => a.indexOf(v) === i).join(" ")}`
            : left > 0
              ? fill(c.texts.pick, { left })
              : c.texts.compare + "."}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
