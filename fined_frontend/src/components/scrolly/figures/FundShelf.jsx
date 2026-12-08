// WinterArc Day 11 v2 Chapter 3 — "Which kind of fund", drawn and animated
// with motion.
//   3.1 a shelf of four jars (liquid, debt, hybrid, equity); tapping one lifts
//       it and draws a donut of its typical mix*, with what it holds and how
//       long money usually waits in it ("n of 4 opened");
//   3.2 SEBI's six-level riskometer, drawn; tapping a type swings the needle
//       on a spring to where that type usually sits;
//   3.3 one fund, two doors: Arjun's coins take the straight direct lane or
//       the regular lane past a distributor who nibbles a share; "Run 20
//       years" grows both bars and shows the gap.
// Saved as state.shelf = {open, type, dial, plan, ran}. Mixes and costs made up.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiHandCoinsFill, PiPlayFill, PiStudentFill, PiTrendUpFill } from "react-icons/pi";
import { Seg } from "./WaKit";
import { Coin, Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { afterCost, fill, inr } from "./winterarcDays815Math";

const MIX = [
  { key: "cash", label: "Cash-like", tint: "#74c0fc" },
  { key: "bonds", label: "Bonds", tint: "#38d9a9" },
  { key: "shares", label: "Shares", tint: "#9775fa" },
];
const RISK = ["#2f9e44", "#74b816", "#fab005", "#fd7e14", "#f76707", "#e03131"];

const polar = (cx, cy, r, deg) => ({ x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy - r * Math.sin((deg * Math.PI) / 180) });
/** An arc from a0 to a1 (degrees, counter-clockwise from 3 o'clock). */
function arc(cx, cy, r, a0, a1) {
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const big = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 < a0 ? 1 : 0;
  return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${big} ${sweep} ${p1.x} ${p1.y}`;
}

/* 3.1 · the shelf */
function Shelf({ c, s, save }) {
  const reduce = useReducedMotion();
  const open = s.open || [];
  const t = c.types.find((x) => x.id === s.type);
  const tap = (id) => save({ type: id, open: open.includes(id) ? open : [...open, id] });
  let a = 90;
  const parts = t ? MIX.filter((m) => t.mix[m.key] > 0).map((m) => {
    const sweep = (t.mix[m.key] / 100) * 360;
    const seg = { ...m, a0: a, a1: a - sweep + (sweep < 360 ? 2 : 0.01), v: t.mix[m.key] };
    a -= sweep;
    return seg;
  }) : [];
  return (
    <>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="0 0 320 132" role="img" aria-label="A shelf of four fund jars">
          <rect x="8" y="112" width="304" height="10" rx="4" className="wk11v-shelf" />
          {c.types.map((x, i) => {
            const cx = 46 + i * 76;
            const on = s.type === x.id;
            return (
              <motion.g key={x.id} className="wk11v-jar" onClick={() => tap(x.id)} initial={false} animate={{ y: on ? -10 : 0 }} whileHover={reduce ? undefined : { y: on ? -10 : -4 }} transition={reduce ? NONE : SPRING} aria-hidden="true">
                <rect x={cx - 22} y="22" width="44" height="8" rx="3" className="wk11v-lid" />
                <rect x={cx - 28} y="30" width="56" height="82" rx="12" className="wk11v-glass" />
                <rect x={cx - 25} y={112 - 3 - 18 * x.level / 1.4} width="50" height={18 * x.level / 1.4} rx="9" fill={x.tint} opacity={open.includes(x.id) ? 0.85 : 0.35} />
                <text x={cx} y="16" textAnchor="middle" className={`wk11v-label${on ? " is-on" : ""}`}>
                  {x.name.replace(" fund", "")}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>
      <div className="wk11v-chips" role="group" aria-label="Fund types">
        {c.types.map((x) => (
          <motion.button key={x.id} type="button" className={`wf-chip${s.type === x.id ? " is-on" : ""}`} aria-pressed={s.type === x.id} whileTap={{ scale: 0.95 }} onClick={() => tap(x.id)}>
            {x.name}
          </motion.button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {t ? (
          <motion.div key={t.id} className="wk11v-open" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={reduce ? NONE : { duration: 0.25 }}>
            <svg className="wk11v-donut" viewBox="0 0 96 96" role="img" aria-label={`${c.texts.mix}: ${parts.map((p) => `${p.label} ${p.v}%`).join(", ")}`}>
              <circle cx="48" cy="48" r="34" className="wk11v-donut-bg" />
              {parts.map((p, i) => (
                <motion.path key={p.key} d={arc(48, 48, 34, p.a0, p.a1)} stroke={p.tint} className="wk11v-donut-seg" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.5, delay: 0.1 + i * 0.35 }} />
              ))}
            </svg>
            <div>
              <small>{c.texts.mix}</small>
              <ul className="wk11v-mix">
                {parts.map((p) => (
                  <li key={p.key}>
                    <i style={{ background: p.tint }} /> {p.label} {p.v}%
                  </li>
                ))}
              </ul>
              <p>
                <strong>Holds:</strong> {t.holds}
              </p>
              <p>
                <strong>Money usually waits:</strong> {t.wait}
              </p>
            </div>
          </motion.div>
        ) : (
          <p className="wf-out">{c.texts.tap}</p>
        )}
      </AnimatePresence>
      <p className="wf-foot">{open.length >= c.types.length ? c.texts.all : fill(c.texts.opened, { n: open.length })}</p>
    </>
  );
}

/* 3.2 · the riskometer */
function Dial({ c, s, save }) {
  const reduce = useReducedMotion();
  const t = c.types.find((x) => x.id === s.dial);
  const angle = t ? 90 - (180 - (t.level - 0.5) * 30) : -90;
  return (
    <>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="-40 0 400 166" role="img" aria-label={t ? fill(c.texts.usually, { t: t.name, l: c.levels[t.level - 1] }) : "A riskometer with six levels, from Low to Very High"}>
          {c.levels.map((l, i) => (
            <motion.path key={l} d={arc(160, 150, 100, 180 - i * 30 - 1, 180 - (i + 1) * 30 + 1)} stroke={RISK[i]} className={`wk11v-risk${t && t.level - 1 === i ? " is-on" : ""}`} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.3, delay: i * 0.12 }} />
          ))}
          {c.levels.map((l, i) => {
            const p = polar(160, 150, 124, 180 - (i + 0.5) * 30);
            return (
              <text key={`t-${l}`} x={p.x} y={p.y + 3} textAnchor={i < 3 ? "end" : "start"} className={`wk11v-risk-t${t && t.level - 1 === i ? " is-on" : ""}`}>
                {l.replace("Moderately", "Mod.").replace("Low to Moderate", "Low–Mod")}
              </text>
            );
          })}
          <g transform="translate(160 150)">
            <motion.g initial={false} animate={{ rotate: angle }} transition={reduce ? NONE : { type: "spring", stiffness: 120, damping: 9 }}>
              <circle r="88" fill="none" stroke="none" />
              <path d="M -5 0 L 0 -80 L 5 0 Z" className="wk11v-needle" />
            </motion.g>
            <circle r="9" className="wk11v-hub" />
          </g>
        </svg>
      </div>
      <div className="wk11v-chips" role="group" aria-label="Fund types">
        {c.types.map((x) => (
          <motion.button key={x.id} type="button" className={`wf-chip${s.dial === x.id ? " is-on" : ""}`} aria-pressed={s.dial === x.id} whileTap={{ scale: 0.95 }} onClick={() => save({ dial: x.id })}>
            {x.name}
          </motion.button>
        ))}
      </div>
      <p className="wf-out" aria-live="polite">
        {!t ? c.texts.pick : t.id === "hybrid" ? c.texts.hybrid : fill(c.texts.usually, { t: t.name, l: c.levels[t.level - 1] })}
      </p>
      <p className="wf-foot">{c.texts.foot}</p>
    </>
  );
}

/* 3.3 · direct vs regular */
function Doors({ c, s, save }) {
  const reduce = useReducedMotion();
  const [runKey, setRunKey] = useState(0);
  const plan = s.plan || "direct";
  const ran = runKey > 0 || !!s.ran;
  const vDirect = afterCost(c.start, c.gross, c.plans.direct, c.years);
  const vRegular = afterCost(c.start, c.gross, c.plans.regular, c.years);
  const max = vDirect;
  const lane = plan === "direct" ? [{ x: 50, y: 52 }, { x: 160, y: 52 }, { x: 272, y: 80 }] : [{ x: 50, y: 108 }, { x: 160, y: 128 }, { x: 272, y: 80 }];
  return (
    <>
      <div className="wk10v-stage wk11v-stage">
        <svg className="wk11v-svg" viewBox="0 0 320 160" role="img" aria-label={`Arjun's money takes the ${plan} lane to the fund`}>
          <path d="M 64 72 C 110 52, 200 52, 250 76" className={`wk11v-lane${plan === "direct" ? " is-on" : ""}`} />
          <path d="M 64 90 C 110 130, 200 140, 250 86" className={`wk11v-lane${plan === "regular" ? " is-on" : ""}`} />
          <text x="160" y="44" textAnchor="middle" className="wk11v-label">
            {c.texts.direct} · {c.plans.direct}%*
          </text>
          <g transform="translate(160 128)">
            <motion.g key={`d-${runKey}-${plan}`} animate={plan === "regular" && runKey && !reduce ? { y: [0, -6, 0] } : { y: 0 }} transition={{ duration: 0.4, delay: 0.5 }}>
              <circle r="16" className="wk11v-dist" />
              <g transform="translate(-10 -10)" className="wk11v-dist-icon">
                <PiHandCoinsFill size={20} />
              </g>
            </motion.g>
          </g>
          <text x="160" y="156" textAnchor="middle" className="wk11v-label">
            {c.texts.regular} · {c.plans.regular}%*
          </text>
          <circle cx="40" cy="80" r="22" className="wk11v-arjun" />
          <g transform="translate(26 66)" className="wk11v-arjun-icon">
            <PiStudentFill size={28} />
          </g>
          <circle cx="280" cy="80" r="24" className="wk11v-fund" />
          <g transform="translate(266 66)" className="wk11v-fund-icon">
            <PiTrendUpFill size={28} />
          </g>
          {runKey > 0 &&
            !reduce &&
            [0, 1, 2].map((i) => (
              <motion.g key={`${runKey}-${plan}-${i}`} initial={{ x: lane[0].x, y: lane[0].y, opacity: 0 }} animate={{ x: lane.map((p) => p.x), y: lane.map((p) => p.y), opacity: [0, 1, 0], scale: plan === "regular" ? [1, 0.75, 0.7] : [1, 1, 1] }} transition={{ duration: 1.1, delay: i * 0.25, ease: "easeInOut" }}>
                <Coin r={8} />
              </motion.g>
            ))}
        </svg>
      </div>
      <Seg label="Plan" value={plan} onPick={(v) => save({ plan: v })} options={[{ id: "direct", label: c.texts.direct }, { id: "regular", label: c.texts.regular }]} />
      <div className="wk11v-bars" aria-live="polite">
        {[
          { id: "direct", label: c.texts.direct, v: vDirect },
          { id: "regular", label: c.texts.regular, v: vRegular },
        ].map((b, i) => (
          <div key={b.id} className={`wk11v-bar-row${plan === b.id ? " is-on" : ""}`}>
            <small>{b.label}</small>
            <div className="wk11v-bar">
              <motion.span initial={false} animate={{ width: ran ? `${(b.v / max) * 100}%` : "12%" }} transition={reduce ? NONE : { ...SOFT, delay: ran ? 0.3 + i * 0.2 : 0 }} />
            </div>
            <strong>
              <Num value={ran ? b.v : c.start} format={inr} />
            </strong>
          </div>
        ))}
      </div>
      <motion.button
        type="button"
        className="wf-act"
        whileTap={{ scale: 0.97 }}
        onClick={() => {
          setRunKey((k) => k + 1);
          save({ ran: true });
        }}
      >
        <PiPlayFill aria-hidden="true" /> {ran ? c.texts.again : c.texts.run}
      </motion.button>
      {ran && (
        <motion.p className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 0.9 }}>
          {fill(c.texts.gap, { d: `${Math.round((c.plans.regular - c.plans.direct) * 10) / 10}%`, g: inr(vDirect - vRegular) })}
        </motion.p>
      )}
    </>
  );
}

export default function FundShelf({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.shelf || {};
  const save = saver(onState, "shelf");
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && <Shelf c={c} s={s} save={save} />}
      {at === 1 && <Dial c={c} s={s} save={save} />}
      {at === 2 && <Doors c={c} s={s} save={save} />}
    </div>
  );
}
