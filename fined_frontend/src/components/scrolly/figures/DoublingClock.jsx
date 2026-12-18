// WinterArc Day 19 v2 Chapter 1 — "How long did it take?", drawn and
// animated with motion.
//   1.1 a clock face whose hand springs round to 2, 6 or 12 years while the
//       ₹10,000 coin stack grows to ₹20,000; the yearly rate stays hidden
//       behind "?" until the reader guesses, then rolls to 41.4 / 12.2 / 5.9%;
//   1.2 the rule of 72: pick 6, 9 or 12% and a coin travels along a 12-year
//       track, splitting into two where 72 ÷ rate lands;
//   1.3 Mum's FD against the friend's share: Total / Per year springs the
//       two bars between 50 vs 100 and 7 vs 12.2.
// Saved as state.clock = {span, rate, view}. All numbers made up*.
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { PiHourglassHighFill } from "react-icons/pi";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { cagr, fill, ruleOf72 } from "./winterarcDays1630Math";

function Clock({ years }) {
  const reduce = useReducedMotion();
  const a = useSpring(0, { stiffness: 60, damping: 11 });
  useEffect(() => {
    const target = (years / 12) * 360;
    if (reduce) a.jump(target);
    else a.set(target);
  }, [years, reduce, a]);
  const hx = useTransform(a, (d) => 90 + 52 * Math.sin((d * Math.PI) / 180));
  const hy = useTransform(a, (d) => 100 - 52 * Math.cos((d * Math.PI) / 180));
  const sweep = useTransform(a, (d) => {
    if (d <= 0.5) return "";
    const end = Math.min(d, 359.5);
    const x = 90 + 64 * Math.sin((end * Math.PI) / 180);
    const y = 100 - 64 * Math.cos((end * Math.PI) / 180);
    return `M90 100 L90 36 A64 64 0 ${end > 180 ? 1 : 0} 1 ${x} ${y} Z`;
  });
  return (
    <g>
      <circle cx="90" cy="100" r="74" className="wk19-face" />
      <motion.path d={sweep} className="wk19-sweep" />
      {Array.from({ length: 12 }, (_, k) => {
        const ang = ((k + 1) / 12) * 2 * Math.PI;
        return (
          <text key={k} x={90 + 60 * Math.sin(ang)} y={104 - 60 * Math.cos(ang)} textAnchor="middle" className="wk19-num">
            {k + 1}
          </text>
        );
      })}
      <motion.line x1="90" y1="100" x2={hx} y2={hy} className="wk19-hand" />
      <circle cx="90" cy="100" r="6" className="wk10v-pivot" />
      <text x="90" y="192" textAnchor="middle" className="wk16-col-l">years</text>
    </g>
  );
}

function Coins({ x, n, label, value }) {
  const reduce = useReducedMotion();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <motion.ellipse
          key={i}
          cx={x}
          cy={170 - i * 9}
          rx="26"
          ry="7"
          className="wk16-stack"
          initial={reduce ? false : { opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduce ? NONE : { ...SOFT, delay: i * 0.05 }}
        />
      ))}
      <text x={x} y={194} textAnchor="middle" className="wk16-col-l">{label}</text>
      <text x={x} y={160 - n * 9} textAnchor="middle" className="wk16-bar-v">{value}</text>
    </g>
  );
}

function Doubling({ rate }) {
  const reduce = useReducedMotion();
  const y = ruleOf72(rate);
  const X0 = 30;
  const W = 280;
  const at = X0 + (y / 12) * W;
  return (
    <svg viewBox="0 0 340 150" className="wk17-svg" role="img" aria-label={`At ${rate}% a year, money doubles in about ${y} years`}>
      <line x1={X0} x2={X0 + W} y1="90" y2="90" className="wk19-track" />
      {Array.from({ length: 13 }, (_, k) => (
        <g key={k}>
          <line x1={X0 + (k / 12) * W} x2={X0 + (k / 12) * W} y1="86" y2="94" className="wk18-tick" />
          {k % 2 === 0 && (
            <text x={X0 + (k / 12) * W} y="110" textAnchor="middle" className="wk18-tick-t">{k}</text>
          )}
        </g>
      ))}
      <text x={X0 + W} y="126" textAnchor="end" className="wk18-tick-t">years</text>
      <motion.g key={`c${rate}`} initial={reduce ? false : { x: X0 }} animate={{ x: at }} transition={reduce ? NONE : { duration: 1.1, ease: "easeInOut" }}>
        <circle cy="70" r="13" className="wa-coin" />
        <text y="74" textAnchor="middle" className="wa-coin-t" style={{ fontSize: 10 }}>₹1</text>
      </motion.g>
      <motion.g key={`d${rate}`} initial={reduce ? false : { x: at, opacity: 0, scale: 0.4 }} animate={{ x: at, opacity: 1, scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 1.1 }}>
        <circle cx="16" cy="40" r="13" className="wa-coin" />
        <circle cx="-16" cy="40" r="13" className="wa-coin" />
        <text x="0" y="22" textAnchor="middle" className="wk19-double">×2</text>
      </motion.g>
      <motion.line key={`l${rate}`} x1={at} x2={at} y1="96" y2="132" className="wk19-mark" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { delay: 1.1, duration: 0.3 }} />
    </svg>
  );
}

function SideBars({ view, fd, friend }) {
  const reduce = useReducedMotion();
  const vals = view === "year" ? [fd.year, friend.year] : [fd.total, friend.total];
  const max = view === "year" ? 15 : 110;
  const H = 120;
  const labels = ["Mum's FD*", "Friend's share*"];
  return (
    <svg viewBox="0 0 340 170" className="wk17-svg" role="img" aria-label={labels.map((l, i) => `${l} ${vals[i].toFixed(1)}%`).join(", ")}>
      <line x1="20" x2="320" y1={H + 20} y2={H + 20} className="wk16-zero" />
      {vals.map((v, i) => {
        const h = (v / max) * H;
        const x = 70 + i * 140;
        return (
          <g key={labels[i]}>
            <motion.rect x={x} width="64" rx="6" className={`wk16-bar ${i ? "is-rev" : "is-profit"}`} initial={false} animate={{ height: h, y: H + 20 - h }} transition={reduce ? NONE : SPRING} />
            <motion.text x={x + 32} textAnchor="middle" className="wk16-bar-v" initial={false} animate={{ y: H + 13 - h }} transition={reduce ? NONE : SPRING}>
              {`${v.toFixed(view === "year" ? 1 : 0)}%`}
            </motion.text>
            <text x={x + 32} y={H + 36} textAnchor="middle" className="wk16-col-l">{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function DoublingClock({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.clock || {};
  const save = saver(onState, "clock");
  const reduce = useReducedMotion();

  if (at === 0) {
    const guessed = state.guesses?.[steps?.[0]?.step_id] !== undefined;
    const span = s.span ?? 12;
    const r = cagr(c.start, c.end, span);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk19-stage">
          <svg viewBox="0 0 340 200" className="wk17-svg" role="img" aria-label={`Doubled in ${span} years${guessed ? `: about ${r.toFixed(1)}% a year` : ""}`}>
            <Clock years={span} />
            <Coins x={226} n={4} label="Start" value="₹10,000" />
            <Coins x={292} n={8} label={`After ${span} yrs`} value="₹20,000" />
          </svg>
        </div>
        <Seg label="How many years" value={span} onPick={(v) => save({ span: v })} options={c.spans.map((n) => ({ id: n, label: fill(c.texts.years, { n }) }))} />
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat">
            <small>Total gain</small>
            <strong>+100%</strong>
          </div>
          <div className="wk10v-stat is-profit">
            <small>Per year</small>
            <strong>{guessed ? <Num value={r} format={(v) => `${v.toFixed(1)}%`} /> : "?"}</strong>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={`${guessed}-${span}`} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
            <PiHourglassHighFill aria-hidden="true" /> {guessed ? fill(c.texts.per_year, { r: r.toFixed(1) }) + ` over ${span} years.` : c.texts.guess_first}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  if (at === 1) {
    const rate = s.rate ?? 9;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk19-stage">
          <Doubling rate={rate} />
        </div>
        <Seg label="Yearly rate" value={rate} onPick={(v) => save({ rate: v })} options={c.rates.map((r) => ({ id: r, label: `${r}%` }))} />
        <AnimatePresence mode="wait">
          <motion.p key={rate} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}>
            {fill(c.texts.rule, { r: rate, y: ruleOf72(rate) })}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  const view = s.view || "total";
  const fdTotal = ((1 + c.fd.rate / 100) ** c.fd.years - 1) * 100;
  const fd = { total: fdTotal, year: c.fd.rate };
  const friend = { total: 100, year: cagr(c.start, c.end, c.fd.years) };
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk19-stage">
        <SideBars view={view} fd={fd} friend={friend} />
      </div>
      <Seg label="Show" value={view} onPick={(v) => save({ view: v })} options={[{ id: "total", label: c.texts.total }, { id: "year", label: c.texts.yearly }]} />
      <AnimatePresence mode="wait">
        <motion.p key={view} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}>
          {view === "year" ? c.texts.yearlies : c.texts.totals}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
