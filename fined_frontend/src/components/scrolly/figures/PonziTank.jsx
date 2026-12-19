// WinterArc Day 21 v2 Chapter 1 — "How a Ponzi runs", drawn and animated
// with motion.
//   1.1 the mentor's tank: an inflow pipe and an outflow pipe labelled "?"
//       until the reader guesses, then "New members' money" and "Returns to
//       earlier members"; a 4%-a-month badge rolls to "≈ 60% a year";
//   1.2 "Play six months": member dots fill a grid month by month (10 → 56)
//       while the inflow pipe pulses harder each month;
//   1.3 "Slow the new members": the inflow dries up, the water drains, the
//       last joiners' dots turn red and a "Closed" sign swings onto the tank.
// Saved as state.ponzi = {played, slowed}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiPlayFill, PiPauseFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { monthlyToYearly } from "./winterarcDays1630Math";

function Tank({ level, labels, inflow, outflow, closed }) {
  const reduce = useReducedMotion();
  const h = level * 100;
  return (
    <g>
      <path d="M20 40 L96 40 L96 62" className="wk17-pipe" />
      <motion.path d="M20 40 L96 40 L96 62" className="wk17-flow" initial={false} animate={inflow && !reduce ? { strokeDashoffset: [24, 0], opacity: 1 } : { opacity: inflow ? 1 : 0 }} transition={inflow && !reduce ? { repeat: Infinity, duration: 0.5 / inflow, ease: "linear" } : NONE} />
      <path d="M190 166 L190 182 L320 182" className="wk17-pipe" />
      <motion.path d="M190 166 L190 182 L320 182" className="wk17-flow is-out" initial={false} animate={outflow && !reduce ? { strokeDashoffset: [0, 24], opacity: 1 } : { opacity: outflow ? 1 : 0 }} transition={outflow && !reduce ? { repeat: Infinity, duration: 0.5, ease: "linear" } : NONE} />
      <rect x="80" y="62" width="128" height="108" rx="10" className="wk17-tank" />
      <motion.rect x="84" width="120" rx="6" className="wk17-water" initial={false} animate={{ height: h, y: 166 - h }} transition={reduce ? NONE : SOFT} />
      <text x="20" y="30" className="wk21-pipe-t">{labels ? labels[0] : "?"}</text>
      <text x="320" y="200" textAnchor="end" className="wk21-pipe-t">{labels ? labels[1] : "?"}</text>
      <AnimatePresence>
        {closed && (
          <motion.g key="closed" initial={reduce ? false : { rotate: -30, y: -40, opacity: 0 }} animate={{ rotate: -8, y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : { ...SPRING, stiffness: 120, damping: 8 }} style={{ transformOrigin: "144px 90px" }}>
            <rect x="104" y="96" width="80" height="26" rx="4" className="wk21-closed" />
            <text x="144" y="114" textAnchor="middle" className="wk21-closed-t">GONE</text>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

function Members({ count, lost }) {
  const reduce = useReducedMotion();
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const red = i >= count - lost;
        return (
          <motion.circle
            key={i}
            cx={232 + col * 12}
            cy={66 + row * 12}
            r="4.5"
            className={`wk21-member${red ? " is-lost" : ""}`}
            initial={reduce ? false : { scale: 0 }}
            animate={{ scale: 1 }}
            transition={reduce ? NONE : { ...SPRING, delay: (i % 14) * 0.02 }}
          />
        );
      })}
    </g>
  );
}

export default function PonziTank({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.ponzi || {};
  const save = saver(onState, "ponzi");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const p = useTicker(c.members.length, 600, runKey, !!s.played);
  const yearly = monthlyToYearly(c.monthly);

  if (at === 0) {
    const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk21-stage">
          <svg viewBox="0 0 340 210" className="wk17-svg" role="img" aria-label={guessed ? "New members' money flows in and out as returns to earlier members" : "A tank with two unlabelled pipes"}>
            <Tank level={0.55} labels={guessed ? [c.texts.newmoney, c.texts.payouts] : null} inflow={guessed ? 1 : 0} outflow={guessed} />
          </svg>
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Promised</small>
            <strong>4% a month</strong>
          </div>
          <div className="wk10v-stat is-bank">
            <small>That's a year of</small>
            <strong><Num value={yearly} format={(v) => `≈ ${Math.round(v)}%`} /></strong>
          </div>
        </div>
        <p className="wf-out" aria-live="polite">{guessed ? c.texts.revealed : c.texts.guess_first}</p>
      </div>
    );
  }

  if (at === 1) {
    const m = runKey ? p : s.played ? c.members.length : 0;
    const count = m ? c.members[m - 1] : 0;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk21-stage">
          <svg viewBox="0 0 340 210" className="wk17-svg" role="img" aria-label={`Month ${m}: ${count} members`}>
            <Tank level={0.55} labels={[c.texts.newmoney, c.texts.payouts]} inflow={m ? 0.6 + m * 0.3 : 0} outflow={m > 0} />
            <Members count={count} lost={0} />
          </svg>
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Month</small>
            <strong>{m || "–"}</strong>
          </div>
          <div className="wk10v-stat">
            <small>Members needed</small>
            <strong><Num value={count} format={(v) => String(Math.round(v))} /></strong>
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={runKey > 0 && p < c.members.length}
          onClick={() => {
            setRunKey((k) => k + 1);
            save({ played: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {s.played ? c.texts.again : c.texts.play}
        </motion.button>
        {m === c.members.length && <p className="wf-out">{c.texts.played}</p>}
      </div>
    );
  }

  const last = c.members.at(-1);
  const lost = s.slowed ? last - c.members[c.members.length - 2] : 0;
  const count = last;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk21-stage">
        <svg viewBox="0 0 340 210" className="wk17-svg" role="img" aria-label={s.slowed ? `The tank ran dry; the last ${lost} members lost the most` : `${last} members, the tank still flowing`}>
          <Tank level={s.slowed ? 0.04 : 0.55} labels={[c.texts.newmoney, c.texts.payouts]} inflow={s.slowed ? 0 : 2} outflow={!s.slowed} closed={!!s.slowed} />
          <Members count={count} lost={lost} />
        </svg>
      </div>
      <motion.button type="button" className={`wf-act${s.slowed ? " is-alt" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ slowed: !s.slowed })}>
        <PiPauseFill aria-hidden="true" /> {s.slowed ? c.texts.undo : c.texts.slow}
      </motion.button>
      <AnimatePresence mode="wait">
        <motion.p key={s.slowed ? "s" : "n"} className={`wf-out${s.slowed ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}>
          {s.slowed ? c.texts.slowed : c.texts.played}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
