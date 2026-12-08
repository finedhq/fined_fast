// WinterArc Day 10 v2 Chapter 3 — "What the market means" (the FinEd Five*),
// drawn and animated with motion.
//   3.1 the TV says "Market up 1%", Arjun's phone says Kulhad −4%; the index
//       as five bubbles sized by weight and a gauge at 1,000; Kulhad sits
//       outside as a dashed bubble;
//   3.2 after the reader's guess on the card: Kisan +20% swells, Big Bank −5%
//       shrinks, point chips float off each bubble and the needle springs to
//       996;
//   3.3 − / + per company (5% a tap, −20% to +20%), bubbles and needle live,
//       a 1,050 mark on the gauge;
//   3.4 Full market cap / Free float: Big Bank's bubble halves, the half its
//       owners keep stays behind as a locked ghost; Nifty 50 and Sensex.
// Saved as state.score = {moves, free}. Companies and values made up.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowDownBold, PiArrowUpBold, PiBankFill, PiCoffeeFill, PiCreditCardFill, PiDeviceMobileFill, PiFactoryFill, PiLockFill, PiMinusBold, PiPlantFill, PiPlusBold, PiSunFill, PiTargetBold, PiTelevisionSimpleFill } from "react-icons/pi";
import { Seg } from "./WaKit";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, indexLevel, pct, weights } from "./winterarcDays815Math";

const ICONS = { bank: PiBankFill, pixel: PiCreditCardFill, sun: PiSunFill, steel: PiFactoryFill, kisan: PiPlantFill };
const SX = 3;
const SY = 2;
const K = 0.75;

function Bubbles({ companies, caps, moves = {}, ghost, outside, pts }) {
  const reduce = useReducedMotion();
  const sized = Object.fromEntries(companies.map((k) => [k.id, caps[k.id] * (1 + (moves[k.id] || 0) / 100)]));
  const w = weights(sized);
  return (
    <svg className="wk10w-bubbles" viewBox="0 0 300 200" role="img" aria-label={companies.map((k) => `${k.name} ${w[k.id].toFixed(0)}%`).join(", ")}>
      {ghost && (
        <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <circle cx={ghost.x * SX} cy={ghost.y * SY} r={K * Math.sqrt(ghost.cap)} className="wk10w-ghost" />
          <g transform={`translate(${ghost.x * SX - 8} ${ghost.y * SY - K * Math.sqrt(ghost.cap) - 8})`} className="wk10w-ghost-icon">
            <rect x="-3" y="-1" width="22" height="18" rx="6" fill="#fff" />
            <PiLockFill size={16} />
          </g>
        </motion.g>
      )}
      {companies.map((k, i) => {
        const m = moves[k.id] || 0;
        const r = K * Math.sqrt(sized[k.id]);
        const cx = k.x * SX;
        const cy = k.y * SY;
        const Icon = ICONS[k.id];
        const size = Math.min(20, Math.max(13, r * 0.55));
        const tone = m > 0 ? "is-up" : m < 0 ? "is-down" : "";
        return (
          <motion.g key={k.id} className={`wk10w-bub ${tone}`} style={{ "--tint": k.tint }} initial={reduce ? false : { opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.08 }}>
            <motion.circle cx={cx} cy={cy} initial={false} animate={{ r }} transition={reduce ? NONE : { type: "spring", stiffness: 120, damping: 11 }} />
            <g transform={`translate(${cx - size / 2} ${cy - size / 2 - 6})`} className="wk10w-bub-icon">
              <Icon size={size} />
            </g>
            <text x={cx} y={cy + 13} textAnchor="middle" className="wk10-bub-w">
              {w[k.id].toFixed(0)}%{m && r >= 26 ? ` ${pct(m, 0)}` : ""}
            </text>
          </motion.g>
        );
      })}
      <AnimatePresence>
        {pts &&
          pts.map((p) => {
            const k = companies.find((x) => x.id === p.id);
            return (
              <motion.g key={`${p.id}-${p.points}`} initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 1, 1], y: -22 }} exit={{ opacity: 0 }} transition={reduce ? NONE : { duration: 1.1, delay: 0.5 }}>
                <rect x={k.x * SX - 24} y={k.y * SY - 40} width="48" height="18" rx="9" className={p.points > 0 ? "wk10w-chip is-up" : "wk10w-chip is-down"} />
                <text x={k.x * SX} y={k.y * SY - 27.5} textAnchor="middle" className="wk10w-chip-t">
                  {p.points > 0 ? "+" : "−"}
                  {Math.abs(Math.round(p.points * 10) / 10)} pts
                </text>
              </motion.g>
            );
          })}
      </AnimatePresence>
      {outside && (
        <motion.g initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SOFT, delay: 0.7 }}>
          <circle cx="18" cy="18" r="15" className="wk10w-outside" />
          <g transform="translate(10 10)" className="wk10w-outside-icon">
            <PiCoffeeFill size={16} />
          </g>
          <text x="38" y="22" className="wk10w-outside-t">
            Kulhad: not in it
          </text>
        </motion.g>
      )}
    </svg>
  );
}

function Gauge({ level, target, label = "FinEd Five*" }) {
  const reduce = useReducedMotion();
  const angle = (v) => Math.max(-90, Math.min(90, ((v - 1000) / 100) * 90));
  const t = target ? (angle(target) * Math.PI) / 180 : 0;
  return (
    <div className="wk10-gauge" aria-live="polite">
      <svg viewBox="0 0 120 70" aria-hidden="true">
        <path d="M10 60 A50 50 0 0 1 110 60" className="wk10-gauge-arc" />
        <path d="M10 60 A50 50 0 0 1 60 10" className="wk10-gauge-down" />
        {target && <line x1={60 + 40 * Math.sin(t)} y1={60 - 40 * Math.cos(t)} x2={60 + 58 * Math.sin(t)} y2={60 - 58 * Math.cos(t)} className="wk10w-gauge-target" />}
        <g transform="translate(60 60)">
          <motion.g initial={false} animate={{ rotate: angle(level) }} transition={reduce ? NONE : { type: "spring", stiffness: 70, damping: 8 }}>
            <circle r="44" fill="none" stroke="none" />
            <line x1="0" y1="0" x2="0" y2="-42" className="wk10w-needle" />
          </motion.g>
        </g>
        <circle cx="60" cy="60" r="5" className="wk10-hub" />
      </svg>
      <small>{label}</small>
      <strong>
        <Num value={level} format={(v) => (Math.round(v * 10) / 10).toLocaleString("en-IN")} />
      </strong>
    </div>
  );
}

const Names = ({ companies }) => (
  <div className="wk10w-names" aria-hidden="true">
    {companies.map((k) => {
      const Icon = ICONS[k.id];
      return (
        <span key={k.id} style={{ "--tint": k.tint }}>
          <Icon /> {k.name}
        </span>
      );
    })}
  </div>
);

export default function Scoreboard({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.score || {};
  const save = saver(onState, "score");
  const reduce = useReducedMotion();
  const byId = Object.fromEntries(c.companies.map((k) => [k.id, k]));
  const caps = Object.fromEntries(c.companies.map((k) => [k.id, k.cap]));
  const breakdown = (parts) =>
    parts
      .filter((p) => p.points)
      .map((p) => `${byId[p.id].name} ${p.points > 0 ? "+" : "−"}${Math.abs(Math.round(p.points * 10) / 10)}`)
      .join(" · ");

  if (at === 0) {
    return (
      <div className="wf-figure">
        <div className="wk10-screens">
          <motion.div className="wk10w-tv" initial={reduce ? false : { opacity: 0, x: -24, rotate: -3 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={reduce ? NONE : SPRING}>
            <small>
              <PiTelevisionSimpleFill aria-hidden="true" /> Evening news
            </small>
            <strong>
              <PiArrowUpBold aria-hidden="true" /> {fill(c.texts.tv, { n: c.news })}
            </strong>
          </motion.div>
          <motion.div className="wk10w-phone" initial={reduce ? false : { opacity: 0, x: 24, rotate: 3 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.2 }}>
            <small>
              <PiDeviceMobileFill aria-hidden="true" /> Arjun's app
            </small>
            <strong>
              <PiArrowDownBold aria-hidden="true" /> {fill(c.texts.phone, { k: pct(c.kulhad, 0) })}
            </strong>
          </motion.div>
        </div>
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10w-board">
          <Gauge level={1000} />
          <Bubbles companies={c.companies} caps={caps} outside />
        </div>
        <Names companies={c.companies} />
        <p className="wf-out">
          {c.texts.start} Kulhad Co.*: {c.texts.outside}.
        </p>
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    const moves = guessed ? c.guessMoves : {};
    const { level, parts } = indexLevel(caps, moves, c.divisor);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10w-board">
          <Gauge level={level} />
          <Bubbles companies={c.companies} caps={caps} moves={moves} pts={guessed ? parts.filter((p) => p.points) : null} />
        </div>
        <Names companies={c.companies} />
        <p className="wf-out" aria-live="polite">{guessed ? breakdown(parts) : c.texts.guess_first}</p>
        {guessed && <p className="wf-out">{c.texts.after}</p>}
      </div>
    );
  }

  if (at === 2) {
    const moves = s.moves || {};
    const { level, parts } = indexLevel(caps, moves, c.divisor);
    const hit = Math.abs(level - c.target) < 1e-6;
    const any = parts.some((p) => p.points);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[2]}</p>
        <div className="wk10w-board">
          <div className="wk10-gauge-col">
            <Gauge level={level} target={c.target} />
            <motion.span className={`wk-target${hit ? " is-hit" : ""}`} animate={hit && !reduce ? { scale: [1, 1.2, 1] } : { scale: 1 }} transition={{ duration: 0.4 }}>
              <PiTargetBold aria-hidden="true" /> {c.target.toLocaleString("en-IN")}
            </motion.span>
          </div>
          <Bubbles companies={c.companies} caps={caps} moves={moves} />
        </div>
        <div className="wk10-movers">
          {c.companies.map((k) => {
            const m = moves[k.id] || 0;
            const Icon = ICONS[k.id];
            return (
              <div key={k.id} className="wk10-mover" style={{ "--tint": k.tint }}>
                <span>
                  <Icon aria-hidden="true" style={{ color: k.tint }} /> {k.name}
                </span>
                <motion.button type="button" whileTap={{ scale: 0.88 }} aria-label={`${k.name} down 5%`} disabled={m <= c.range[0]} onClick={() => save({ moves: { ...moves, [k.id]: m - c.snap } })}>
                  <PiMinusBold aria-hidden="true" />
                </motion.button>
                <strong className={m < 0 ? "is-neg" : m > 0 ? "is-pos" : ""}>{m ? pct(m, 0) : "0%"}</strong>
                <motion.button type="button" whileTap={{ scale: 0.88 }} aria-label={`${k.name} up 5%`} disabled={m >= c.range[1]} onClick={() => save({ moves: { ...moves, [k.id]: m + c.snap } })}>
                  <PiPlusBold aria-hidden="true" />
                </motion.button>
              </div>
            );
          })}
        </div>
        <p className="wf-out" aria-live="polite">
          {any ? breakdown(parts) : "Every company at its starting price."}
        </p>
        <AnimatePresence>
          {hit && (
            <motion.p className="wf-stamp" initial={reduce ? false : { opacity: 0, scale: 0.7, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={reduce ? NONE : SPRING}>
              {c.texts.hit}
            </motion.p>
          )}
        </AnimatePresence>
        {any && (
          <button type="button" className="wf-act wf-act--ghost wf-act--sm" onClick={() => save({ moves: {} })}>
            {c.texts.reset}
          </button>
        )}
      </div>
    );
  }

  const free = s.free ?? false;
  const shown = free ? caps : Object.fromEntries(c.companies.map((k) => [k.id, k.full || k.cap]));
  const big = c.companies.find((k) => k.full);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[3]}</p>
      <Seg label="Weights" value={free} onPick={(v) => save({ free: v })} options={[{ id: false, label: "Full market cap" }, { id: true, label: "Free float" }]} />
      <div className="wk10v-stage">
        <Bubbles companies={c.companies} caps={shown} ghost={free && big ? { x: big.x, y: big.y, cap: big.full } : null} />
      </div>
      <Names companies={c.companies} />
      <AnimatePresence mode="wait">
        <motion.p key={String(free)} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={reduce ? NONE : { duration: 0.25 }}>
          {free ? c.texts.free : c.texts.full}
        </motion.p>
      </AnimatePresence>
      <p className="wf-out">{c.texts.real}</p>
    </div>
  );
}
