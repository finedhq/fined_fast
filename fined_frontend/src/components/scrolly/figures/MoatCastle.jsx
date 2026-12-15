// WinterArc Day 16 v2 Chapter 2 — "Is it a good business?", drawn and
// animated with motion.
//   2.1 Kulhad as a castle behind a rippling moat; four challenge cards flip
//       (rotateY spring) to "Moat holds" (a shield pulses on the wall) or
//       "Moat leaks" (a crack draws itself and a coin trickles out);
//   2.2 two years of revenue and profit bars; the profit bars stay hidden
//       behind "?" until the reader guesses, then all four grow and a costs
//       bar rises behind them;
//   2.3 a promise tracker: tap a year and a dashed "promised" bar and a solid
//       "opened" bar race out, ending on a tick or a near-miss mark.
// Saved as state.moat = {flipped: [], years: []}. All numbers made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCheckBold, PiShieldCheckFill, PiWarningFill } from "react-icons/pi";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { change, fill, pct } from "./winterarcDays1630Math";

function Castle({ flipped, challengers }) {
  const reduce = useReducedMotion();
  const last = challengers.find((x) => x.id === flipped.at(-1));
  const leaks = challengers.filter((x) => flipped.includes(x.id) && !x.holds).length;
  return (
    <svg viewBox="0 0 340 170" className="wk16-svg" role="img" aria-label={`Castle with a moat; ${flipped.length} of ${challengers.length} challenges checked`}>
      <motion.ellipse
        cx="170"
        cy="140"
        rx="150"
        ry="24"
        className="wk16-moat"
        animate={reduce ? {} : { rx: [150, 153, 150] }}
        transition={reduce ? NONE : { repeat: Infinity, duration: 3, ease: "easeInOut" }}
      />
      <path d="M40 140 q10 -4 20 0 t20 0 t20 0 M240 140 q10 -4 20 0 t20 0 t20 0" className="wk16-wave" />
      <g className="wk16-castle">
        <rect x="110" y="62" width="120" height="74" rx="3" />
        {[110, 140, 170, 200].map((x) => (
          <rect key={x} x={x} y="52" width="16" height="14" />
        ))}
        <rect x="92" y="40" width="30" height="96" rx="2" />
        <rect x="218" y="40" width="30" height="96" rx="2" />
        <path d="M88 40 L107 18 L126 40 Z M214 40 L233 18 L252 40 Z" className="wk16-roof" />
        <path d="M156 136 L156 104 Q170 90 184 104 L184 136 Z" className="wk16-gate" />
      </g>
      <text x="170" y="84" textAnchor="middle" className="wk16-castle-t">KULHAD</text>
      {Array.from({ length: leaks }, (_, i) => (
        <motion.path
          key={`crack${i}`}
          d={i ? "M226 70 l-6 10 l5 6 l-7 12" : "M104 72 l6 10 l-5 7 l7 11"}
          className="wk16-crack"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={reduce ? NONE : { duration: 0.6 }}
        />
      ))}
      <AnimatePresence>
        {last && (
          <motion.g
            key={last.id}
            initial={reduce ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={reduce ? NONE : SPRING}
            style={{ transformOrigin: "170px 30px" }}
          >
            <g transform="translate(156 10)" className={last.holds ? "wk16-hold" : "wk16-leak"}>
              {last.holds ? <PiShieldCheckFill size={28} /> : <PiWarningFill size={28} />}
            </g>
          </motion.g>
        )}
      </AnimatePresence>
      {last && !last.holds && !reduce && (
        <motion.g key={`drip-${last.id}`} initial={{ x: 230, y: 100, opacity: 1 }} animate={{ x: 262, y: 150, opacity: 0 }} transition={{ duration: 1, delay: 0.4 }}>
          <circle r="7" className="wa-coin" />
        </motion.g>
      )}
    </svg>
  );
}

function FlipCard({ x, on, onFlip, texts }) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      className={`wk16-flip${on ? (x.holds ? " is-hold" : " is-leak") : ""}`}
      aria-pressed={on}
      onClick={onFlip}
      whileTap={{ scale: 0.97 }}
      initial={false}
      animate={{ rotateY: on ? 360 : 0 }}
      transition={reduce ? NONE : { ...SPRING, stiffness: 120 }}
    >
      <strong>{x.label}</strong>
      {on ? (
        <span>
          {x.holds ? <PiShieldCheckFill aria-hidden="true" /> : <PiWarningFill aria-hidden="true" />} {x.holds ? texts.holds : texts.leaks}
        </span>
      ) : (
        <span className="is-q">Tap to test</span>
      )}
    </motion.button>
  );
}

function Bars({ years, guessed }) {
  const reduce = useReducedMotion();
  const H = 120;
  const max = 40;
  const h = (v) => (v / max) * H;
  return (
    <svg viewBox="0 0 340 180" className="wk16-svg" role="img" aria-label={years.map((y) => `${y.label}: revenue ₹${y.revenue} crore, profit ₹${y.profit} crore`).join("; ")}>
      <line x1="10" x2="330" y1={H + 20} y2={H + 20} className="wk16-zero" />
      {years.map((y, i) => {
        const x = 40 + i * 150;
        const costs = y.revenue - y.profit;
        return (
          <g key={y.id}>
            <motion.rect
              x={x}
              width="50"
              rx="5"
              className="wk16-bar is-rev"
              initial={reduce ? false : { height: 0, y: H + 20 }}
              animate={{ height: h(y.revenue), y: H + 20 - h(y.revenue) }}
              transition={reduce ? NONE : { ...SOFT, delay: i * 0.2 }}
            />
            <text x={x + 25} y={H + 14 - h(y.revenue)} textAnchor="middle" className="wk16-bar-v">₹{y.revenue}</text>
            {guessed ? (
              <>
                <motion.rect
                  x={x + 56}
                  width="20"
                  rx="4"
                  className="wk16-bar is-cost"
                  initial={reduce ? false : { height: 0, y: H + 20 }}
                  animate={{ height: h(costs), y: H + 20 - h(costs) }}
                  transition={reduce ? NONE : { ...SOFT, delay: 0.6 + i * 0.2 }}
                />
                <motion.rect
                  x={x + 82}
                  width="30"
                  rx="4"
                  className="wk16-bar is-profit"
                  initial={reduce ? false : { height: 0, y: H + 20 }}
                  animate={{ height: h(y.profit), y: H + 20 - h(y.profit) }}
                  transition={reduce ? NONE : { ...SPRING, delay: 1 + i * 0.2 }}
                />
                <text x={x + 97} y={H + 14 - h(y.profit)} textAnchor="middle" className="wk16-bar-v is-profit">₹{y.profit}</text>
              </>
            ) : (
              <motion.text
                x={x + 90}
                y={H}
                textAnchor="middle"
                className="wk10v-q"
                animate={reduce ? {} : { scale: [1, 1.15, 1] }}
                transition={reduce ? NONE : { repeat: Infinity, duration: 1.6 }}
              >
                ?
              </motion.text>
            )}
            <text x={x + 56} y={H + 36} textAnchor="middle" className="wk16-col-l">{y.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Promises({ promises, years, onPick }) {
  const reduce = useReducedMotion();
  const max = 45;
  return (
    <div className="wk16-promises">
      {promises.map((p, i) => {
        const on = years.includes(p.id);
        const met = p.done >= p.promised;
        return (
          <motion.button
            key={p.id}
            type="button"
            className={`wk16-prow${on ? " is-on" : ""}`}
            aria-pressed={on}
            onClick={() => onPick(p.id)}
            whileTap={{ scale: 0.98 }}
            initial={reduce ? false : { opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={reduce ? NONE : { ...SPRING, delay: i * 0.08 }}
          >
            <span className="wk16-prow-l">{p.label}</span>
            <span className="wk16-ptrack">
              <motion.i className="is-promised" initial={false} animate={{ width: on ? `${(p.promised / max) * 100}%` : "0%" }} transition={reduce ? NONE : SOFT} />
              <motion.i className="is-done" initial={false} animate={{ width: on ? `${(p.done / max) * 100}%` : "0%" }} transition={reduce ? NONE : { ...SOFT, delay: 0.25 }} />
            </span>
            <span className={`wk16-prow-v${on ? (met ? " is-met" : " is-near") : ""}`}>
              {on ? (
                <>
                  {p.done}/{p.promised} {met && <PiCheckBold aria-label="met" />}
                </>
              ) : (
                "Tap"
              )}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export default function MoatCastle({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.moat || {};
  const save = saver(onState, "moat");
  const reduce = useReducedMotion();
  const flipped = s.flipped || [];
  const years = s.years || [];

  if (at === 0) {
    const last = c.challengers.find((x) => x.id === flipped.at(-1));
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk16-stage is-sky">
          <Castle flipped={flipped} challengers={c.challengers} />
        </div>
        <div className="wk16-flips">
          {c.challengers.map((x) => (
            <FlipCard key={x.id} x={x} texts={c.texts} on={flipped.includes(x.id)} onFlip={() => !flipped.includes(x.id) && save({ flipped: [...flipped, x.id] })} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={flipped.length} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
            {flipped.length === c.challengers.length ? c.texts.all : last ? last.why : c.texts.tap}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    const [a, b] = c.years;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk16-stage">
          <Bars years={c.years} guessed={guessed} />
        </div>
        <div className="wk10v-legend wk16-legend">
          <span className="is-rev">Revenue {pct(change(a.revenue, b.revenue), 0)}</span>
          {guessed && <span className="is-cost">Costs {pct(change(a.revenue - a.profit, b.revenue - b.profit), 0)}</span>}
          {guessed && <span className="is-profit">Profit {pct(change(a.profit, b.profit), 0)}</span>}
        </div>
        <p className="wf-out" aria-live="polite">{guessed ? c.texts.costs : c.texts.guess_first}</p>
      </div>
    );
  }

  const last = c.promises.find((p) => p.id === years.at(-1));
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk16-stage wk13v-col">
        <Promises promises={c.promises} years={years} onPick={(id) => !years.includes(id) && save({ years: [...years, id] })} />
        <div className="wk10v-legend wk16-legend">
          <span className="is-promised">Promised</span>
          <span className="is-done">Opened</span>
        </div>
      </div>
      <p className="wf-out" aria-live="polite">{years.length === c.promises.length ? c.texts.record : last ? fill(c.texts.kept, last) : c.texts.year}</p>
    </div>
  );
}
