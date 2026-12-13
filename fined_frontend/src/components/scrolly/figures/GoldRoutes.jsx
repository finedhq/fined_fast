// WinterArc Day 14 v2 Chapter 1 — "Four ways to buy gold", drawn and
// animated with motion.
//   1.1 four counters; after the guess, ₹10,000 coins drop into each and the
//       gold stack each one hands back rises to its height;
//   1.2 a bar per route: the gold part grows, the cost part peels off in red;
//       tap a route for its breakdown;
//   1.3 each counter's safety net draws itself (torn for digital gold);
//   1.4 gold and silver price lines draw across 8 years while the interest
//       counter stays at ₹0; the SGB stamp lands.
// Saved as state.gold = {paid, pick, net, played}. Costs made up*.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  PiChartLineUpFill,
  PiCoinFill,
  PiDeviceMobileFill,
  PiDiamondFill,
  PiLockFill,
  PiPlayFill,
  PiShieldCheckFill,
  PiWarningFill,
} from "react-icons/pi";
import { Coin, Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr } from "./winterarcDays815Math";

const ICONS = { jewel: PiDiamondFill, coin: PiCoinFill, etf: PiChartLineUpFill, digital: PiDeviceMobileFill };
const NET_ICONS = { own: PiLockFill, sebi: PiShieldCheckFill, open: PiWarningFill };

function Counters({ c, paid, runKey }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk14v-counters">
      {c.routes.map((r, i) => {
        const Icon = ICONS[r.id];
        const h = paid ? (r.held / c.amount) * 64 : 0;
        return (
          <div key={r.id} className={`wk14v-counter is-${r.id}`}>
            <svg viewBox="0 0 80 110" className="wk14v-counter-svg" aria-hidden="true">
              <path d="M4 20 L40 4 L76 20 Z" className="wk14v-awning" />
              <rect x="6" y="20" width="68" height="86" rx="6" className="wk14v-booth" />
              <rect x="16" y={100 - 64} width="48" height="64" rx="3" className="wk14v-slot" />
              <motion.rect
                key={`g-${runKey}`}
                x="16"
                width="48"
                rx="3"
                className="wk14v-gold"
                initial={reduce ? false : { height: 0, y: 100 }}
                animate={{ height: h, y: 100 - h }}
                transition={reduce ? NONE : { ...SOFT, delay: 0.7 + i * 0.12 }}
              />
              {paid && (
                <motion.rect
                  key={`k-${runKey}`}
                  x="16"
                  width="48"
                  y={36}
                  rx="3"
                  className="wk14v-cost"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 64 - h, opacity: 1 }}
                  transition={reduce ? NONE : { ...SOFT, delay: 1.1 + i * 0.12 }}
                />
              )}
              {paid &&
                [0, 1, 2].map((k) => (
                  <motion.g
                    key={`c-${runKey}-${k}`}
                    initial={reduce ? false : { y: -30, opacity: 0 }}
                    animate={{ y: 0, opacity: [0, 1, 1, 0] }}
                    transition={reduce ? NONE : { duration: 0.8, delay: i * 0.12 + k * 0.1 }}
                  >
                    <g transform={`translate(${28 + k * 12} 44)`}>
                      <Coin r={6} />
                    </g>
                  </motion.g>
                ))}
            </svg>
            <span className="wk14v-counter-name">
              <Icon aria-hidden="true" /> {r.label}
            </span>
            <strong className="wk14v-counter-val">{paid ? <Num value={r.held} format={(x) => inr(x)} /> : inr(c.amount)}</strong>
          </div>
        );
      })}
    </div>
  );
}

function Scale({ c, pick, onPick }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk14v-scale" role="group" aria-label="Gold value per route">
      {c.routes.map((r, i) => {
        const lost = c.amount - r.held;
        return (
          <motion.button
            key={r.id}
            type="button"
            className={`wk14v-scale-row${pick === r.id ? " is-on" : ""}`}
            aria-pressed={pick === r.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPick(r.id)}
          >
            <small>{r.label}</small>
            <span className="wk14v-scale-bar">
              <motion.span
                className="wk14v-scale-gold"
                initial={reduce ? false : { width: "100%" }}
                animate={{ width: `${(r.held / c.amount) * 100}%` }}
                transition={reduce ? NONE : { ...SOFT, delay: 0.2 + i * 0.15 }}
              />
              <motion.span
                className="wk14v-scale-cost"
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${(lost / c.amount) * 100}%` }}
                transition={reduce ? NONE : { ...SOFT, delay: 0.2 + i * 0.15 }}
              />
            </span>
            <strong>
              <Num value={r.held} format={(x) => inr(x)} />
            </strong>
          </motion.button>
        );
      })}
    </div>
  );
}

function Nets({ c, net, onPick }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk14v-nets">
      {c.routes.map((r, i) => {
        const Icon = NET_ICONS[r.net];
        const torn = r.net === "open";
        return (
          <motion.button
            key={r.id}
            type="button"
            className={`wk14v-net is-${r.net}${net === r.id ? " is-on" : ""}`}
            aria-pressed={net === r.id}
            whileTap={{ scale: 0.96 }}
            onClick={() => onPick(r.id)}
          >
            <span className="wk14v-net-name">{r.label}</span>
            <svg viewBox="0 0 80 34" className="wk14v-net-svg" aria-hidden="true">
              <motion.path
                d={torn ? "M4 6 Q20 30 34 22 M46 22 Q60 30 76 6" : "M4 6 Q40 40 76 6"}
                className="wk14v-net-line"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={reduce ? NONE : { duration: 0.7, delay: 0.2 + i * 0.15 }}
              />
              {!torn &&
                [16, 28, 40, 52, 64].map((x, k) => (
                  <motion.line
                    key={x}
                    x1={x}
                    y1={8}
                    x2={x}
                    y2={14 + 10 * Math.sin((x / 80) * Math.PI)}
                    className="wk14v-net-thread"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? NONE : { duration: 0.3, delay: 0.6 + i * 0.15 + k * 0.05 }}
                  />
                ))}
            </svg>
            <span className="wk14v-net-tag">
              <Icon aria-hidden="true" /> {c.texts.nets[r.net]}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

function Wobble({ c, runKey }) {
  const reduce = useReducedMotion();
  const W = 300;
  const H = 120;
  const all = [...c.wobble.gold, ...c.wobble.silver];
  const lo = Math.min(...all) - 4;
  const hi = Math.max(...all) + 4;
  const pts = (arr) => arr.map((v, i) => `${(i / (arr.length - 1)) * W},${H - ((v - lo) / (hi - lo)) * H}`).join(" ");
  return (
    <svg viewBox={`-6 -6 ${W + 60} ${H + 24}`} className="wk14v-wobble" role="img" aria-label="Made-up gold and silver price lines over 8 years">
      <line x1="0" y1={H - ((100 - lo) / (hi - lo)) * H} x2={W} y2={H - ((100 - lo) / (hi - lo)) * H} className="wk14v-base" />
      {["silver", "gold"].map((k, i) => (
        <motion.polyline
          key={`${k}-${runKey}`}
          points={pts(c.wobble[k])}
          className={`wk14v-line is-${k}`}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={reduce ? NONE : { duration: 1.6, delay: i * 0.3, ease: "easeInOut" }}
        />
      ))}
      <text x={W + 6} y={H - ((c.wobble.gold.at(-1) - lo) / (hi - lo)) * H + 4} className="wk14v-line-t is-gold">Gold*</text>
      <text x={W + 6} y={H - ((c.wobble.silver.at(-1) - lo) / (hi - lo)) * H + 4} className="wk14v-line-t is-silver">Silver*</text>
      <text x="0" y={H + 16} className="wk14v-line-t">Year 0</text>
      <text x={W} y={H + 16} textAnchor="end" className="wk14v-line-t">Year 8</text>
    </svg>
  );
}

export default function GoldRoutes({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.gold || {};
  const save = saver(onState, "gold");
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
  const paid = runKey > 0 || !!s.paid;
  const pick = c.routes.find((r) => r.id === s.pick);
  const net = c.routes.find((r) => r.id === s.net);

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && (
        <>
          <div className="wk10v-stage wk14v-stage">
            <Counters c={c} paid={paid} runKey={runKey} />
          </div>
          <motion.button
            type="button"
            className="wf-act"
            whileTap={{ scale: 0.97 }}
            disabled={!guessed}
            onClick={() => {
              setRunKey((k) => k + 1);
              save({ paid: true });
            }}
          >
            <PiCoinFill aria-hidden="true" /> {c.texts.pay}
          </motion.button>
          <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : paid ? c.texts.paid : ""}</p>
        </>
      )}
      {at === 1 && (
        <>
          <div className="wk10v-stage wk14v-stage wk13v-col">
            <Scale c={c} pick={s.pick} onPick={(id) => save({ pick: id })} />
          </div>
          {pick ? (
            <motion.div key={pick.id} className="wk14v-break" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : SPRING}>
              <p className="wf-out" aria-live="polite">
                {fill(c.texts.lost, { route: pick.label, lost: inr(c.amount - pick.held), held: inr(pick.held) })}
              </p>
              <ul>
                {pick.costs.map((k) => (
                  <li key={k.label}>
                    <span>{k.label}*</span>
                    <strong>{inr(k.v)}</strong>
                  </li>
                ))}
              </ul>
            </motion.div>
          ) : (
            <p className="wf-out">{c.texts.pick}</p>
          )}
          <p className="wf-foot">{c.texts.foot}</p>
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk14v-stage">
            <Nets c={c} net={s.net} onPick={(id) => save({ net: id })} />
          </div>
          <p className="wf-out" aria-live="polite">{net ? `${net.label}: ${net.netText}` : c.texts.net_pick}</p>
        </>
      )}
      {at === 3 && (
        <>
          <div className="wk10v-stage wk14v-stage wk13v-col">
            {(runKey > 0 || s.played) && <Wobble c={c} runKey={runKey} />}
            <div className="wk14v-zero">
              <small>{c.texts.interest}</small>
              <motion.strong
                key={`z-${runKey}`}
                initial={false}
                animate={reduce || !runKey ? undefined : { scale: [1, 1.25, 1, 1.25, 1] }}
                transition={{ duration: 1.6 }}
              >
                ₹0
              </motion.strong>
            </div>
            <motion.div
              key={`sgb-${runKey}`}
              className="wk14v-sgb"
              initial={reduce ? false : { rotate: -18, scale: 1.6, opacity: 0 }}
              animate={{ rotate: -4, scale: 1, opacity: 1 }}
              transition={reduce ? NONE : { ...SPRING, delay: runKey ? 1.8 : 0.3 }}
            >
              <PiWarningFill aria-hidden="true" /> {c.texts.sgb}
            </motion.div>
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
            <PiPlayFill aria-hidden="true" /> {runKey > 0 || s.played ? c.texts.again : c.texts.play}
          </motion.button>
          {(runKey > 0 || s.played) && <p className="wf-out">{c.texts.swing}</p>}
        </>
      )}
    </div>
  );
}
