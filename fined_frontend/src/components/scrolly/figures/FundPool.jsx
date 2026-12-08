// WinterArc Day 11 v2 Chapter 1 — "How a fund works" (the Pool Fund*), drawn
// and animated with motion.
//   1.1 "Pool the money": 100 people (ten figures) throw coins into a glass
//       pot, the pot fills, company tiles pop in, units and NAV count up;
//   1.2 "Run the month": the tiles swell 8%, the pot rises, the NAV tag
//       springs ₹10 → ₹10.80;
//   1.3 "Invest ₹5,000": Arjun's coin arcs into the pot, units tick up by 463,
//       the NAV tag holds at ₹10.80 with a tick;
//   1.4 after the reader's guess, "Run the year": Fund A (10 coins of 100
//       units, NAV ₹10) and Fund B (1 coin, NAV ₹100) both rise 10% and land
//       on the same ₹11,000.
// Saved as state.pool = {pooled, grown, joined, ran}. Numbers made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBankFill, PiCheckBold, PiCoinsFill, PiFactoryFill, PiPlantFill, PiPlayFill, PiShoppingCartFill, PiStorefrontFill, PiStudentFill, PiSunFill, PiUserFill } from "react-icons/pi";
import { Coin, Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, nav, unitsFor } from "./winterarcDays815Math";

const TILES = [PiBankFill, PiFactoryFill, PiStorefrontFill, PiSunFill, PiPlantFill, PiShoppingCartFill];
const JAR = { x: 112, y: 64, w: 96, h: 124 };
const lakh = (v) => `₹${(v / 1e5).toLocaleString("en-IN", { maximumFractionDigits: 2 })} lakh`;
const nf = (v) => Math.round(v).toLocaleString("en-IN");

/** The glass pot with its fill, company tiles and a NAV tag. */
function Pot({ level, tiles, swell, navText, navKey, ok }) {
  const reduce = useReducedMotion();
  const h = JAR.h * level;
  return (
    <g>
      <rect x={JAR.x + 14} y={JAR.y - 14} width={JAR.w - 28} height="12" rx="3" className="wk11v-lid" />
      <rect x={JAR.x} y={JAR.y} width={JAR.w} height={JAR.h} rx="18" className="wk11v-glass" />
      <motion.rect x={JAR.x + 3} width={JAR.w - 6} rx="15" className="wk11v-fill" initial={false} animate={{ y: JAR.y + JAR.h - 3 - h, height: h }} transition={reduce ? NONE : SOFT} />
      {TILES.map((Icon, i) => {
        const cx = JAR.x + 22 + (i % 3) * 26;
        const cy = JAR.y + JAR.h - 30 - Math.floor(i / 3) * 26;
        return (
          <motion.g key={i} initial={false} animate={tiles ? { opacity: 1, scale: swell ? 1.12 : 1 } : { opacity: 0, scale: 0 }} transition={reduce ? NONE : { ...SPRING, delay: tiles && !swell ? 0.6 + i * 0.07 : 0.05 * i }}>
            <rect x={cx - 11} y={cy - 11} width="22" height="22" rx="6" className="wk11v-tile" />
            <g transform={`translate(${cx - 8} ${cy - 8})`} className="wk11v-tile-icon">
              <Icon size={16} />
            </g>
          </motion.g>
        );
      })}
      <rect x={JAR.x + 10} y={JAR.y + 10} width="6" height="60" rx="3" className="wk11v-shine" />
      <g transform={`translate(${JAR.x + JAR.w / 2} ${JAR.y - 34})`}>
        <motion.g key={navKey} initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : SPRING}>
          <rect x="-46" y="-12" width="92" height="22" rx="11" className="wk11v-tag" />
          <text y="3.5" textAnchor="middle" className="wk11v-tag-t">
            {navText}
          </text>
        </motion.g>
        <AnimatePresence>
          {ok && (
            <motion.g initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 1 }}>
              <circle cx="50" cy="-1" r="9" className="wk11v-ok" />
              <g transform="translate(43 -8)" className="wk11v-ok-icon">
                <PiCheckBold size={14} />
              </g>
            </motion.g>
          )}
        </AnimatePresence>
      </g>
    </g>
  );
}

function Crowd({ runKey }) {
  const reduce = useReducedMotion();
  const spots = Array.from({ length: 10 }, (_, i) => ({ x: 22 + (i % 2) * 30, y: 40 + Math.floor(i / 2) * 30 }));
  return (
    <g>
      {spots.map((p, i) => (
        <g key={i} transform={`translate(${p.x - 10} ${p.y - 10})`} className="wk11v-person">
          <PiUserFill size={20} />
        </g>
      ))}
      <text x="37" y="196" textAnchor="middle" className="wk11v-label">
        100 people
      </text>
      {runKey > 0 &&
        !reduce &&
        spots.map((p, i) => (
          <motion.g key={`${runKey}-${i}`} initial={{ x: p.x + 12, y: p.y, opacity: 0 }} animate={{ x: [p.x + 12, 110, 160], y: [p.y, 20, 70], opacity: [0, 1, 0] }} transition={{ duration: 0.9, delay: i * 0.08, ease: "easeInOut" }}>
            <Coin r={7} />
          </motion.g>
        ))}
    </g>
  );
}

function Arjun({ runKey, units }) {
  const reduce = useReducedMotion();
  return (
    <g>
      <circle cx="280" cy="118" r="22" className="wk11v-arjun" />
      <g transform="translate(266 104)" className="wk11v-arjun-icon">
        <PiStudentFill size={28} />
      </g>
      <text x="280" y="156" textAnchor="middle" className="wk11v-label">
        Arjun
      </text>
      {runKey > 0 && !reduce && (
        <motion.g key={runKey} initial={{ x: 270, y: 104, opacity: 0 }} animate={{ x: [270, 236, 160], y: [104, 26, 70], opacity: [0, 1, 0] }} transition={{ duration: 1, ease: "easeInOut" }}>
          <Coin r={10} />
        </motion.g>
      )}
      <AnimatePresence>
        {units && (
          <motion.g initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 1 }}>
            <rect x="248" y="166" width="64" height="20" rx="10" className="wk11v-units" />
            <text x="280" y="180" textAnchor="middle" className="wk11v-units-t">
              {units}
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

/* 1.4 · two funds, two NAVs, one result */
function TwoFunds({ c, ran, runKey }) {
  const reduce = useReducedMotion();
  const k = 1 + c.compare.rise / 100;
  return (
    <svg className="wk11v-svg" viewBox="0 0 320 196" role="img" aria-label={ran ? "Both funds end at ₹11,000" : "Fund A: 1,000 units at ₹10. Fund B: 100 units at ₹100."}>
      {c.compare.funds.map((f, i) => {
        const x = i ? 196 : 36;
        const units = c.compare.amount / f.nav;
        const coins = units / 100;
        const lvl = 0.55 * (ran ? k : 1);
        return (
          <g key={f.id}>
            <rect x={x + 10} y="38" width="68" height="10" rx="3" className="wk11v-lid" />
            <rect x={x} y="48" width="88" height="112" rx="16" className="wk11v-glass" />
            <motion.rect x={x + 3} width="82" rx="13" className="wk11v-fill" initial={false} animate={{ y: 157 - 106 * lvl, height: 106 * lvl }} transition={reduce ? NONE : { ...SOFT, delay: ran ? 0.2 : 0 }} />
            {Array.from({ length: coins }, (_, j) => (
              <motion.g key={j} initial={reduce ? false : { opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.1 + j * 0.06 }}>
                <g transform={`translate(${x + 22 + (j % 3) * 22} ${coins > 1 ? 144 - Math.floor(j / 3) * 18 : 130})`}>
                  <Coin r={coins > 1 ? 9 : 20} label={coins > 1 ? "₹" : "100"} />
                </g>
              </motion.g>
            ))}
            <text x={x + 44} y="184" textAnchor="middle" className="wk11v-label">
              {f.label}: {nf(units)} units
            </text>
            <motion.g key={`${f.id}-${runKey}-${ran}`} initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: ran ? 0.4 : 0 }}>
              <rect x={x + 4} y="6" width="80" height="22" rx="11" className="wk11v-tag" />
              <text x={x + 44} y="21.5" textAnchor="middle" className="wk11v-tag-t">
                NAV {inr(f.nav * (ran ? k : 1))}
              </text>
            </motion.g>
          </g>
        );
      })}
      <AnimatePresence>
        {ran && (
          <motion.g initial={reduce ? false : { scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.9 }}>
            <circle cx="160" cy="104" r="18" className="wk11v-eq" />
            <text x="160" y="111" textAnchor="middle" className="wk11v-eq-t">
              =
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

export default function FundPool({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.pool || {};
  const save = saver(onState, "pool");
  const reduce = useReducedMotion();
  const [poolKey, setPoolKey] = useState(0);
  const [growKey, setGrowKey] = useState(0);
  const [joinKey, setJoinKey] = useState(0);
  const [yearKey, setYearKey] = useState(0);

  const units0 = (c.people * c.each) / c.nav0;
  const pot0 = c.people * c.each;
  const pot1 = pot0 * (1 + c.rise / 100);
  const nav1 = nav(pot1, units0);
  const newUnits = unitsFor(c.join, nav1);

  if (at === 3) {
    const guessed = state.guesses?.[steps?.[3]?.step_id] !== undefined;
    const ran = yearKey > 0 || !!s.ran;
    const end = c.compare.amount * (1 + c.compare.rise / 100);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[3]}</p>
        <div className="wk10v-stage wk11v-stage">
          <TwoFunds c={c} ran={ran} runKey={yearKey} />
        </div>
        <div className="wk11v-pair" aria-live="polite">
          {c.compare.funds.map((f) => (
            <div key={f.id} className="wk11v-pair-card">
              <small>{f.label}</small>
              <strong>
                <Num value={ran ? end : c.compare.amount} format={(v) => inr(v)} />
              </strong>
            </div>
          ))}
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={!guessed}
          onClick={() => {
            setYearKey((k) => k + 1);
            save({ ran: true });
          }}
        >
          <PiPlayFill aria-hidden="true" /> {ran ? c.texts.again : c.texts.run}
        </motion.button>
        <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : ran ? c.texts.same : ""}</p>
      </div>
    );
  }

  const pooled = at > 0 || !!s.pooled;
  const grown = at > 1 || (at === 1 && !!s.grown);
  const joined = at === 2 && !!s.joined;
  const pot = !pooled ? 0 : grown ? pot1 + (joined ? c.join : 0) : pot0;
  const units = !pooled ? 0 : units0 + (joined ? newUnits : 0);
  const navNow = pooled ? (grown ? nav1 : c.nav0) : null;
  const level = !pooled ? 0 : grown ? 0.62 + (joined ? 0.01 : 0) : 0.55;

  const action = [
    { label: s.pooled ? c.texts.again : c.texts.pool, run: () => (setPoolKey((k) => k + 1), save({ pooled: true })) },
    { label: s.grown ? c.texts.again : c.texts.grow, run: () => (setGrowKey((k) => k + 1), save({ grown: true })) },
    { label: s.joined ? c.texts.again : c.texts.invest, run: () => (setJoinKey((k) => k + 1), save({ joined: true })) },
  ][at];
  const out = [pooled && s.pooled ? c.texts.pooled : null, grown && s.grown ? c.texts.grown : null, joined ? fill(c.texts.joined, { u: newUnits.toFixed(2) }) : null][at];

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="0 0 320 200" role="img" aria-label={`Pot ${inr(pot)}, ${nf(units)} units, NAV ${navNow ? inr(navNow) : "not set"}`}>
          <Crowd runKey={poolKey} />
          <Pot level={level} tiles={pooled} swell={grown} navText={navNow ? `NAV ₹${navNow.toFixed(2)}` : "NAV ?"} navKey={`${navNow}-${growKey}`} ok={joined} />
          {at === 2 && <Arjun runKey={joinKey} units={joined ? `${Math.round(newUnits)} units` : null} />}
          {at === 1 && grown && !reduce && (
            <motion.g key={growKey} initial={{ opacity: 0, y: 10 }} animate={{ opacity: [0, 1, 1, 0], y: [10, -6, -10, -16] }} transition={{ duration: 1.6 }}>
              <text x="236" y="120" className="wk11v-up">
                +8%
              </text>
            </motion.g>
          )}
        </svg>
      </div>
      <div className="wk11v-stats" aria-live="polite">
        <div>
          <small>In the pot</small>
          <strong>
            <Num value={pot} format={(v) => (v ? lakh(v) : "₹0")} />
          </strong>
        </div>
        <div>
          <small>Units</small>
          <strong>
            <Num value={units} format={nf} />
          </strong>
        </div>
        <div className="is-nav">
          <small>NAV = pot ÷ units</small>
          <strong>{navNow ? <Num value={navNow} format={(v) => `₹${v.toFixed(2)}`} /> : "–"}</strong>
        </div>
      </div>
      <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={action.run}>
        <PiCoinsFill aria-hidden="true" /> {action.label}
      </motion.button>
      {out && (
        <motion.p key={out} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { delay: 0.8 }}>
          {out}
        </motion.p>
      )}
      {at === 0 && <p className="wf-foot">{c.texts.foot}</p>}
    </div>
  );
}
