// WinterArc Day 17 v2 Chapter 2 — "The balance sheet" as a two-pan scale,
// drawn and animated with motion.
//   2.1 the reader taps an item (outlets, stock, cash, loan, bills), then a
//       pan; a wrong pan shakes the chip back. Each block springs onto its
//       pan and the beam tips; once all five are on, the owners' equity block
//       drops onto the right pan and the beam levels;
//   2.2 "Keep it": ₹3 crore of cash lands on the left and equity grows by
//       ₹3 crore on the right; the beam wobbles and settles level;
//   2.3 after the guess, "Borrow ₹5 crore": cash +5 on the left, loan +5 on
//       the right, equity unchanged.
// Saved as state.balance = {placed, kept, borrowed}. All numbers made up*.
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { PiBankFill, PiPiggyBankFill } from "react-icons/pi";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { balance } from "./winterarcDays1630Math";

const PX = 1.7; // px per ₹1 crore
const BW = 78;

function Stack({ blocks, side }) {
  const reduce = useReducedMotion();
  const tops = blocks.map((_, i) => blocks.slice(0, i + 1).reduce((s, b) => s + b.amount * PX, 0));
  return (
    <g>
      {blocks.map((b, i) => {
        const h = b.amount * PX;
        const y = tops[i];
        return (
          <motion.g
            key={b.key || b.id}
            initial={reduce ? false : { y: -120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={reduce ? NONE : { ...SPRING, delay: b.delay || 0 }}
          >
            <rect x={-BW / 2} y={38 - y} width={BW} height={h - 1} rx="3" className={`wk17-block is-${b.tone || side}`} />
            {h >= 12 && (
              <text x="0" y={38 - y + h / 2 + 3.5} textAnchor="middle" className="wk17-block-t">
                {h >= 26 ? `${b.label} ₹${b.amount}` : `₹${b.amount}`}
              </text>
            )}
          </motion.g>
        );
      })}
    </g>
  );
}

function Scale({ left, right, wobbleKey }) {
  const reduce = useReducedMotion();
  const lw = left.reduce((s, b) => s + b.amount, 0);
  const rw = right.reduce((s, b) => s + b.amount, 0);
  const target = Math.max(-12, Math.min(12, (lw - rw) * 0.6));
  const angle = useSpring(0, { stiffness: 50, damping: 7 });
  useEffect(() => {
    if (reduce) {
      angle.jump(target);
      return;
    }
    if (wobbleKey) angle.set(target + 5);
    const t = setTimeout(() => angle.set(target), wobbleKey ? 250 : 0);
    return () => clearTimeout(t);
  }, [target, wobbleKey, reduce, angle]);
  const L = 120;
  const rad = (a) => (a * Math.PI) / 180;
  const lx = useTransform(angle, (a) => 170 - L * Math.cos(rad(a)));
  const ly = useTransform(angle, (a) => 50 + L * Math.sin(rad(a)));
  const rx = useTransform(angle, (a) => 170 + L * Math.cos(rad(a)));
  const ry = useTransform(angle, (a) => 50 - L * Math.sin(rad(a)));
  return (
    <svg viewBox="0 0 340 230" className="wk17-svg" role="img" aria-label={`Owns ₹${lw} crore; owes and owners ₹${rw} crore`}>
      <rect x="163" y="50" width="14" height="168" rx="4" className="wk10v-post" />
      <rect x="120" y="214" width="100" height="12" rx="6" className="wk10v-post" />
      <motion.line x1={lx} y1={ly} x2={rx} y2={ry} className="wk10v-beam" />
      <circle cx="170" cy="50" r="8" className="wk10v-pivot" />
      {[
        { x: lx, y: ly, blocks: left, side: "owns", name: "Owns" },
        { x: rx, y: ry, blocks: right, side: "owes", name: "Owes + owners" },
      ].map((p) => (
        <motion.g key={p.side} style={{ x: p.x, y: p.y }}>
          <line x1="0" y1="0" x2="-40" y2="96" className="wk10v-string" />
          <line x1="0" y1="0" x2="40" y2="96" className="wk10v-string" />
          <g transform="translate(0 58)">
            <Stack blocks={p.blocks} side={p.side} />
          </g>
          <path d="M-48 96 Q0 116 48 96 Z" className="wk10v-pan" />
          <text y="128" textAnchor="middle" className="wk16-col-l">
            {p.name} ₹{p.blocks.reduce((s, b) => s + b.amount, 0)}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}

export default function BalanceSheet({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.balance || {};
  const save = saver(onState, "balance");
  const reduce = useReducedMotion();
  const [pick, setPick] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [wobble, setWobble] = useState(0);
  const placed = s.placed || {};
  const all = c.items.every((i) => placed[i.id] === i.side);
  const base = balance(c.items);

  const blocksFor = (side, extra = []) => [...c.items.filter((i) => (at === 0 ? placed[i.id] === side : i.side === side)), ...extra];

  if (at === 0) {
    const left = blocksFor("owns");
    const right = blocksFor("owes", all ? [{ id: "equity", label: c.texts.equity, amount: base.equity, tone: "equity", delay: 0.3 }] : []);
    const waiting = c.items.filter((i) => placed[i.id] !== i.side);
    const place = (side) => {
      if (!pick) return;
      const it = c.items.find((i) => i.id === pick);
      if (it.side === side) {
        save({ placed: { ...placed, [pick]: side } });
        setPick(null);
        setWrong(null);
      } else {
        setWrong(pick);
        setTimeout(() => setWrong(null), 700);
      }
    };
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk17-stage">
          <Scale left={left} right={right} wobbleKey={0} />
        </div>
        {waiting.length > 0 && (
          <>
            <div className="wk17-chips" role="group" aria-label="Items to place">
              {waiting.map((i) => (
                <motion.button
                  key={i.id}
                  type="button"
                  className={`wk17-chip${pick === i.id ? " is-on" : ""}`}
                  aria-pressed={pick === i.id}
                  onClick={() => setPick(i.id)}
                  whileTap={{ scale: 0.96 }}
                  animate={wrong === i.id && !reduce ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  {i.label} <b>₹{i.amount}</b>
                </motion.button>
              ))}
            </div>
            <div className="wf-act-row">
              <motion.button type="button" className="wf-act wf-act--ghost" whileTap={{ scale: 0.97 }} disabled={!pick} onClick={() => place("owns")}>
                <PiPiggyBankFill aria-hidden="true" /> {c.texts.owns}
              </motion.button>
              <motion.button type="button" className="wf-act wf-act--ghost" whileTap={{ scale: 0.97 }} disabled={!pick} onClick={() => place("owes")}>
                <PiBankFill aria-hidden="true" /> {c.texts.owes}
              </motion.button>
            </div>
          </>
        )}
        <AnimatePresence mode="wait">
          <motion.p key={wrong ? "w" : all ? "a" : "p"} className={`wf-out${wrong ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
            {wrong ? c.texts.wrong : all ? c.texts.balanced : c.texts.pick}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  const kept = at === 1 ? !!s.kept : true;
  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  const borrowed = at === 2 && guessed && !!s.borrowed;
  const left = blocksFor("owns", [
    ...(kept ? [{ id: "kept", key: "kept", label: "Cash", amount: c.keep, tone: "cash", delay: at === 1 ? 0.1 : 0 }] : []),
    ...(borrowed ? [{ id: "borrowcash", key: "bc", label: "Cash", amount: c.borrow, tone: "cash", delay: 0.1 }] : []),
  ]);
  const right = blocksFor("owes", [
    ...(borrowed ? [{ id: "newloan", key: "nl", label: "Loan", amount: c.borrow, tone: "owes", delay: 0.3 }] : []),
    { id: "equity", key: `eq${kept}`, label: c.texts.equity, amount: base.equity + (kept ? c.keep : 0), tone: "equity" },
  ]);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk17-stage">
        <Scale left={left} right={right} wobbleKey={wobble} />
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={at === 2 && !guessed}
        onClick={() => {
          setWobble((k) => k + 1);
          save(at === 1 ? { kept: true } : { borrowed: true });
        }}
      >
        {at === 1 ? <PiPiggyBankFill aria-hidden="true" /> : <PiBankFill aria-hidden="true" />} {at === 1 ? c.texts.keep : c.texts.borrow}
      </motion.button>
      <p className="wf-out" aria-live="polite">
        {at === 1 ? (s.kept ? c.texts.kept : c.texts.keep + ".") : !guessed ? c.texts.guess_first : s.borrowed ? c.texts.borrowed : c.texts.borrow + "."}
      </p>
    </div>
  );
}
