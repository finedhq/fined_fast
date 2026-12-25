// WinterArc Day 25 v2 Chapter 1 — "Three accounts", drawn and animated with
// motion.
//   1.1 three doors (bank, trading, demat), each with a key; tapping a key
//       swings its door open on a spring to show what it holds;
//   1.2 four jobs: tap one, then the account that does it (wrong ones shake
//       back, right ones spring onto the door);
//   1.3 after the guess, a share token travels exchange → clearing → demat
//       vault, passing the broker by.
// Saved as state.keys = {open, placed}. Names made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiCertificateFill, PiKeyFill, PiReceiptFill, PiVaultFill, PiBuildingsFill } from "react-icons/pi";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";

const ICON = { bank: PiBankFill, trading: PiReceiptFill, demat: PiVaultFill };

function Doors({ doors, open, onKey, placed, jobs }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk25-doors">
      {doors.map((d) => {
        const Icon = ICON[d.id];
        const isOpen = open.includes(d.id);
        return (
          <div key={d.id} className="wk25-door-wrap">
            <div className="wk25-frame">
              <span className="wk25-inside">
                <Icon aria-hidden="true" />
                <small>{d.holds}</small>
              </span>
              <motion.div className="wk25-door" initial={false} animate={{ rotateY: isOpen ? -75 : 0 }} transition={reduce ? NONE : { ...SPRING, stiffness: 90 }} style={{ transformOrigin: "left center" }} />
            </div>
            <strong>{d.label}</strong>
            {onKey && (
              <motion.button type="button" className={`wk25-key${isOpen ? " is-on" : ""}`} aria-pressed={isOpen} whileTap={{ scale: 0.92, rotate: 20 }} onClick={() => onKey(d.id)} aria-label={`Open ${d.label}`}>
                <PiKeyFill aria-hidden="true" />
              </motion.button>
            )}
            <AnimatePresence>
              {(jobs || [])
                .filter((j) => placed?.[j.id] === d.id)
                .map((j) => (
                  <motion.em key={j.id} initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : SPRING}>
                    {j.text}
                  </motion.em>
                ))}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function Route({ go }) {
  const reduce = useReducedMotion();
  const stops = [
    { x: 40, Icon: PiBuildingsFill, label: "Exchange" },
    { x: 130, Icon: PiReceiptFill, label: "Broker", skip: true },
    { x: 220, Icon: PiBankFill, label: "Clearing" },
    { x: 305, Icon: PiVaultFill, label: "His demat" },
  ];
  return (
    <svg viewBox="0 0 340 150" className="wk22-chart" role="img" aria-label="A share travels from the exchange through clearing to Arjun's demat">
      <path d="M40 70 L305 70" className="wk10v-path" />
      {stops.map((s) => (
        <g key={s.label}>
          <circle cx={s.x} cy="70" r="22" className={`wk10v-stop${s.skip ? " wk25-skip" : ""}`} />
          <g transform={`translate(${s.x - 12} 58)`} className="wk10v-stop-icon">
            <s.Icon size={24} />
          </g>
          <text x={s.x} y="110" textAnchor="middle" className="wk10v-stop-label">{s.label}</text>
          {s.skip && <text x={s.x} y="124" textAnchor="middle" className="wk25-skip-t">orders only</text>}
        </g>
      ))}
      {go && (
        <motion.g initial={reduce ? false : { x: 40, y: 30 }} animate={{ x: [40, 130, 220, 305], y: [30, 18, 30, 40] }} transition={reduce ? NONE : { duration: 2.2, ease: "easeInOut" }}>
          <g transform="translate(-11 -11)" className="wk10v-cert">
            <PiCertificateFill size={22} />
          </g>
        </motion.g>
      )}
    </svg>
  );
}

export default function AccountKeys({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.keys || {};
  const save = saver(onState, "keys");
  const reduce = useReducedMotion();
  const [pick, setPick] = useState(null);
  const [wrong, setWrong] = useState(null);
  const open = s.open || [];
  const placed = s.placed || {};
  const fade = (key, text, warn) => (
    <AnimatePresence mode="wait">
      <motion.p key={key} className={`wf-out${warn ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
        {text}
      </motion.p>
    </AnimatePresence>
  );

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk25-stage">
          <Doors doors={c.doors} open={open} onKey={(id) => save({ open: open.includes(id) ? open.filter((x) => x !== id) : [...open, id] })} />
        </div>
        {fade(open.length === 3 ? "a" : "o", open.length === 3 ? c.texts.all : c.texts.open)}
      </div>
    );
  }

  if (at === 1) {
    const waiting = c.jobs.filter((j) => !placed[j.id]);
    const place = (door) => {
      if (!pick) return;
      const j = c.jobs.find((x) => x.id === pick);
      if (j.door === door) {
        save({ placed: { ...placed, [pick]: door } });
        setPick(null);
      } else {
        setWrong(pick);
        setTimeout(() => setWrong(null), 650);
      }
    };
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk25-stage wk13v-col">
          <Doors doors={c.doors} open={["bank", "trading", "demat"]} placed={placed} jobs={c.jobs} />
          <div className="wf-seg" role="group" aria-label="Accounts">
            {c.doors.map((d) => (
              <motion.button key={d.id} type="button" className="wf-seg-btn" disabled={!pick} whileTap={{ scale: 0.95 }} onClick={() => place(d.id)}>
                {d.label}
              </motion.button>
            ))}
          </div>
          {waiting.length > 0 && (
            <div className="wk17-chips">
              {waiting.map((j) => (
                <motion.button key={j.id} type="button" className={`wk17-chip${pick === j.id ? " is-on" : ""}`} aria-pressed={pick === j.id} onClick={() => setPick(j.id)} whileTap={{ scale: 0.96 }} animate={wrong === j.id && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.45 }}>
                  {j.text}
                </motion.button>
              ))}
            </div>
          )}
        </div>
        {fade(wrong ? "w" : waiting.length ? "p" : "s", wrong ? c.texts.wrong : waiting.length ? c.texts.pick : c.texts.sorted, !!wrong)}
      </div>
    );
  }

  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk25-stage">
        <Route go={guessed} />
      </div>
      {fade(guessed ? "r" : "g", guessed ? c.texts.route : c.texts.guess_first)}
    </div>
  );
}
