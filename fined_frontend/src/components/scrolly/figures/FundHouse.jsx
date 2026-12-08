// WinterArc Day 11 v2 Chapter 2 — "Who holds the money", drawn and animated
// with motion.
//   2.1 five roles sit round the fund; tapping one springs it forward, draws
//       its line to the fund and shows its job ("n of 5 seen");
//   2.2 after the reader's guess, "Let the AMC try": the fund house runs at
//       the custodian's vault, bounces off the glass, and the lock shakes;
//   2.3 a leaky tank: pick a yearly cost and the water (₹1 lakh after 20
//       years) springs down from the dashed no-cost line while drops fall out.
// Saved as state.house = {seen, pick, tried, cost}. Growth rate made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBriefcaseFill, PiEyeFill, PiGavelFill, PiLockKeyFill, PiNotebookFill, PiPlayFill, PiShieldCheckFill, PiVaultFill } from "react-icons/pi";
import { Seg } from "./WaKit";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { afterCost, fill, inr } from "./winterarcDays815Math";

const ICONS = { sebi: PiGavelFill, trust: PiEyeFill, amc: PiBriefcaseFill, cust: PiVaultFill, rta: PiNotebookFill };
const C = { x: 160, y: 104 };
const SPOTS = [
  { x: 160, y: 26 },
  { x: 262, y: 72 },
  { x: 228, y: 178 },
  { x: 92, y: 178 },
  { x: 58, y: 72 },
];

/* 2.1 · the five roles */
function Roles({ c, s, save }) {
  const reduce = useReducedMotion();
  const seen = s.seen || [];
  const pick = s.pick;
  const role = c.roles.find((r) => r.id === pick);
  const tap = (id) => save({ pick: id, seen: seen.includes(id) ? seen : [...seen, id] });
  return (
    <>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="0 0 320 210" role="img" aria-label={`The fund in the middle, with ${c.roles.map((r) => r.name).join(", ")} around it`}>
          {c.roles.map((r, i) => {
            const p = SPOTS[i];
            const on = seen.includes(r.id);
            return (
              <motion.line
                key={`l-${r.id}`}
                x1={C.x}
                y1={C.y}
                x2={p.x}
                y2={p.y}
                className={`wk11v-link${pick === r.id ? " is-on" : ""}`}
                initial={false}
                animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                transition={reduce ? NONE : { duration: 0.5 }}
              />
            );
          })}
          <circle cx={C.x} cy={C.y} r="30" className="wk11v-fund" />
          <text x={C.x} y={C.y - 2} textAnchor="middle" className="wk11v-fund-t">
            Your
          </text>
          <text x={C.x} y={C.y + 12} textAnchor="middle" className="wk11v-fund-t">
            fund
          </text>
          {c.roles.map((r, i) => {
            const p = SPOTS[i];
            const Icon = ICONS[r.id];
            const on = pick === r.id;
            return (
              <g key={r.id} transform={`translate(${p.x} ${p.y})`}>
                <motion.g
                  className={`wk11v-role${on ? " is-on" : ""}${seen.includes(r.id) ? " is-seen" : ""}`}
                  onClick={() => tap(r.id)}
                  initial={false}
                  animate={{ scale: on ? 1.18 : 1 }}
                  whileHover={reduce ? undefined : { scale: on ? 1.18 : 1.08 }}
                  transition={reduce ? NONE : SPRING}
                  aria-hidden="true"
                >
                  <circle r="20" />
                  <g transform="translate(-11 -11)">
                    <Icon size={22} />
                  </g>
                </motion.g>
                <text y={i === 0 ? -26 : 34} textAnchor="middle" className="wk11v-label">
                  {r.name.replace(" (fund house)", "")}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="wk11v-chips" role="group" aria-label="Roles">
        {c.roles.map((r) => (
          <motion.button key={r.id} type="button" className={`wf-chip${pick === r.id ? " is-on" : ""}`} aria-pressed={pick === r.id} whileTap={{ scale: 0.95 }} onClick={() => tap(r.id)}>
            {r.name}
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={pick || "none"} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={reduce ? NONE : { duration: 0.2 }}>
          {role ? (
            <>
              <strong>{role.name}:</strong> {role.job}.
            </>
          ) : (
            c.texts.tap
          )}
        </motion.p>
      </AnimatePresence>
      <p className="wf-foot">{seen.length >= c.roles.length ? c.texts.all : fill(c.texts.seen, { n: seen.length })}</p>
    </>
  );
}

/* 2.2 · the AMC can't reach the vault */
function Vault({ c, s, save, guessed }) {
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const tried = runKey > 0 || !!s.tried;
  const moving = runKey > 0 && !reduce;
  return (
    <>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="0 0 320 180" role="img" aria-label="The fund house on the left; the custodian's vault on the right, behind a glass wall">
          <rect x="196" y="34" width="104" height="112" rx="14" className="wk11v-vault" />
          <g transform="translate(222 58)" className="wk11v-vault-icon">
            <PiVaultFill size={52} />
          </g>
          <text x="248" y="134" textAnchor="middle" className="wk11v-label">
            Custodian
          </text>
          <g transform="translate(286 40)">
            <motion.g key={`lock-${runKey}`} animate={moving ? { rotate: [0, -16, 14, -8, 0] } : { rotate: 0 }} transition={{ duration: 0.5, delay: 0.55 }}>
              <circle r="14" className="wk11v-lock" />
              <g transform="translate(-9 -9)" className="wk11v-lock-icon">
                <PiLockKeyFill size={18} />
              </g>
            </motion.g>
          </g>
          <motion.rect key={`wall-${runKey}`} x="176" y="22" width="6" height="136" rx="3" className="wk11v-wall" animate={moving ? { opacity: [0.45, 1, 0.45] } : { opacity: 0.45 }} transition={{ duration: 0.6, delay: 0.45 }} />
          <motion.g key={`amc-${runKey}`} animate={moving ? { x: [0, 96, 78, 0] } : { x: 0 }} transition={{ duration: 1.3, times: [0, 0.4, 0.55, 1], ease: "easeInOut" }}>
            <circle cx="56" cy="90" r="26" className="wk11v-amc" />
            <g transform="translate(42 76)" className="wk11v-amc-icon">
              <PiBriefcaseFill size={28} />
            </g>
          </motion.g>
          <text x="56" y="134" textAnchor="middle" className="wk11v-label">
            AMC
          </text>
          <AnimatePresence>
            {tried && (
              <motion.g initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 1.1 }}>
                <circle cx="179" cy="164" r="11" className="wk11v-ok" />
                <g transform="translate(171 156)" className="wk11v-ok-icon">
                  <PiShieldCheckFill size={16} />
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        disabled={!guessed}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ tried: true });
        }}
      >
        <PiPlayFill aria-hidden="true" /> {tried ? c.texts.again : c.texts.try}
      </motion.button>
      <p className="wf-out" aria-live="polite">
        {!guessed ? c.texts.guess_first : tried ? c.texts.tried : ""}
      </p>
      {tried && <p className="wf-foot">{c.texts.caveat}</p>}
    </>
  );
}

/* 2.3 · the leaky tank */
function Leak({ c, s, save }) {
  const reduce = useReducedMotion();
  const cost = s.cost ?? c.costs[1];
  const top = afterCost(c.start, c.gross, 0, c.years);
  const end = afterCost(c.start, c.gross, cost, c.years);
  const lost = top - end;
  const TANK = { x: 96, y: 24, w: 128, h: 140 };
  const h = (v) => (TANK.h - 6) * (v / top);
  const drops = Math.round(cost * 4);
  return (
    <>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="0 0 320 200" role="img" aria-label={`${inr(c.start)} grows to ${inr(top)} with no cost, or ${inr(end)} after a ${cost}% cost`}>
          <rect x={TANK.x} y={TANK.y} width={TANK.w} height={TANK.h} rx="12" className="wk11v-glass" />
          <motion.rect x={TANK.x + 3} width={TANK.w - 6} rx="10" className="wk11v-fill" initial={false} animate={{ y: TANK.y + TANK.h - 3 - h(end), height: h(end) }} transition={reduce ? NONE : SOFT} />
          <line x1={TANK.x - 8} x2={TANK.x + TANK.w + 8} y1={TANK.y + 3} y2={TANK.y + 3} className="wk11v-ghost" />
          <text x={TANK.x + TANK.w + 12} y={TANK.y + 7} className="wk11v-label is-left">
            {c.texts.nocost}
          </text>
          <motion.line x1={TANK.x - 8} x2={TANK.x + TANK.w + 8} className="wk11v-mark" initial={false} animate={{ y1: TANK.y + TANK.h - 3 - h(end), y2: TANK.y + TANK.h - 3 - h(end) }} transition={reduce ? NONE : SOFT} />
          <circle cx={TANK.x + TANK.w - 18} cy={TANK.y + TANK.h} r="5" className="wk11v-hole" />
          {!reduce &&
            Array.from({ length: drops }, (_, i) => (
              <motion.circle key={`${cost}-${i}`} cx={TANK.x + TANK.w - 18} r="4" className="wk11v-drop" initial={{ cy: TANK.y + TANK.h, opacity: 0 }} animate={{ cy: [TANK.y + TANK.h, 196], opacity: [0, 1, 0] }} transition={{ duration: 0.7, delay: 0.15 * i, ease: "easeIn" }} />
            ))}
          <text x={TANK.x + TANK.w + 22} y={TANK.y + TANK.h - 4} className="wk11v-label is-left">
            −{cost}% a year
          </text>
        </svg>
      </div>
      <Seg label="Yearly cost" value={cost} onPick={(v) => save({ cost: v })} options={c.costs.map((v) => ({ id: v, label: `${v}%` }))} />
      <div className="wk11v-stats" aria-live="polite">
        <div>
          <small>{c.texts.nocost}</small>
          <strong>{inr(top)}</strong>
        </div>
        <div>
          <small>{fill(c.texts.after, { c: `${cost}%` })}</small>
          <strong>
            <Num value={end} format={inr} />
          </strong>
        </div>
        <div className="is-loss">
          <small>Lost to costs</small>
          <strong>
            <Num value={lost} format={inr} />
          </strong>
        </div>
      </div>
    </>
  );
}

export default function FundHouse({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.house || {};
  const save = saver(onState, "house");
  const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && <Roles c={c} s={s} save={save} />}
      {at === 1 && <Vault c={c} s={s} save={save} guessed={guessed} />}
      {at === 2 && <Leak c={c} s={s} save={save} />}
    </div>
  );
}
