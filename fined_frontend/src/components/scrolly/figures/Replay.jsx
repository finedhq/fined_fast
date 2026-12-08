// WinterArc Day 9 v2 Chapter 1 — "What 40% leaves out".
//   1.1 Arjun's ₹1,00,000 in two jars (sister's fee in 1 year, long-term in
//       10) and the reel that started it: "This share made 40% last year";
//   1.2 the reader guesses on the card how many of 10 years lost money, then
//       presses play: an FD and a shares fund race year by year from ₹10,000,
//       each year's result pops out under the chart, losses flash red;
//   1.3 the reel's +40% year is tagged, with the −22% year before it:
//       together only +9.2%;
//   1.4 tap a year: if the ₹40,000 fee had sat in shares that year, what's
//       left (year 5: ₹31,200, ₹8,800 short) against the FD's ₹42,600.
// Drawn and animated with motion (2026-12-08): the reel is a phone that
// slides in with a rocket and counting likes, coins drop into two glass jars,
// year chips spring in (loss years shake), and 1.4 pours the fee jar against
// a ₹40,000 line.
// Saved as state.replay = {played, year}. Every return is made up.
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowCounterClockwiseBold, PiChatCircleFill, PiHeartFill, PiPlayFill, PiRocketLaunchFill } from "react-icons/pi";
import { Coin, Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, pathValues, pct } from "./winterarcDays815Math";

const W = 320;
const H = 165;
const PAD = { l: 40, r: 54, t: 14, b: 12 };
const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Play 0 → n years over n × ms; returns the current (fractional) year. */
function usePlayhead(n, ms, runKey, done) {
  const [t, setT] = useState(done ? n : 0);
  const raf = useRef(0);
  useEffect(() => {
    if (!runKey) return undefined;
    const instant = reduced();
    let t0;
    const tick = (now) => {
      t0 ??= now;
      const v = instant ? n : Math.min(n, (now - t0) / ms);
      setT(v);
      if (v < n) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [runKey, n, ms]);
  return t;
}

/** A glass jar (SVG) whose level springs to `level` (0–1), with coins dropping in. */
function Jar({ level, tint, coins, delay = 0, line }) {
  const reduce = useReducedMotion();
  const top = 16;
  const bottom = 104;
  const h = (bottom - top) * level;
  return (
    <svg viewBox="0 0 90 112" className="wk9v-jar-svg" aria-hidden="true">
      <rect x="18" y="4" width="54" height="10" rx="3" className="wk9v-lid" />
      <rect x="12" y={top} width="66" height={bottom - top} rx="12" className="wk9v-glass" />
      <motion.rect x="15" width="60" rx="9" fill={tint} initial={reduce ? false : { y: bottom, height: 0 }} animate={{ y: bottom - h, height: h }} transition={reduce ? NONE : { ...SOFT, delay }} />
      {line != null && <line x1="6" x2="84" y1={bottom - (bottom - top) * line} y2={bottom - (bottom - top) * line} className="wk9v-jar-line" />}
      {!reduce &&
        Array.from({ length: coins }, (_, i) => (
          <motion.g key={i} initial={{ x: 32 + (i % 3) * 13, y: -20, opacity: 0 }} animate={{ y: [-20, bottom - h + 8 + (i % 2) * 6], opacity: [0, 1, 0] }} transition={{ duration: 0.7, delay: delay + 0.15 + i * 0.16, ease: "easeIn" }}>
            <Coin r={6} />
          </motion.g>
        ))}
      <rect x="20" y={top + 8} width="6" height="54" rx="3" className="wk9v-shine" />
    </svg>
  );
}

function Jars({ c }) {
  const reduce = useReducedMotion();
  const max = c.feeJar + c.longJar;
  const jar = (cls, label, amount, when, tint, i) => (
    <motion.div className={`wk9-jar ${cls}`} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 + i * 0.25 }}>
      <Jar level={(amount / max) * 1.3} tint={tint} coins={2 + i} delay={0.7 + i * 0.25} />
      <strong>
        <Num value={amount} format={(v) => inr(Math.round(v / 1000) * 1000)} />
      </strong>
      <span>{label}</span>
      <small>{when}</small>
    </motion.div>
  );
  return (
    <div className="wk9-intro">
      <motion.div className="wk9v-reel" aria-label={c.texts.reel} initial={reduce ? false : { opacity: 0, x: -30, rotate: -6 }} animate={{ opacity: 1, x: 0, rotate: -2 }} transition={reduce ? NONE : SPRING}>
        <span className="wk9v-notch" aria-hidden="true" />
        <span className="wk9-reel-tag">{c.texts.reel_tag}</span>
        <p className="wk9-reel-big">{c.texts.reel}</p>
        <p className="wk9-reel-sub">{c.texts.reel_sub}</p>
        <span className="wk9v-likes" aria-hidden="true">
          <PiHeartFill /> <Num value={48.2} format={(v) => `${v.toFixed(1)}k`} /> <PiChatCircleFill /> <Num value={3104} format={(v) => Math.round(v).toLocaleString("en-IN")} />
        </span>
        <motion.span className="wk9v-rocket" aria-hidden="true" animate={reduce ? {} : { y: [0, -8, 0], x: [0, 3, 0], rotate: [0, 8, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
          <PiRocketLaunchFill />
        </motion.span>
      </motion.div>
      <div className="wk9-jars">
        {jar("is-fee", c.texts.fee_jar, c.feeJar, c.texts.fee_when, "#ff922b", 0)}
        {jar("is-long", c.texts.long_jar, c.longJar, c.texts.long_when, "#7048e8", 1)}
      </div>
    </div>
  );
}

export default function Replay({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.replay || {};
  const save = saver(onState, "replay");
  const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
  const n = c.shares.length;
  const reduce = useReducedMotion();

  const shares = useMemo(() => [c.start, ...pathValues(c.start, c.shares)], [c]);
  const fd = useMemo(() => Array.from({ length: n + 1 }, (_, k) => c.start * (1 + c.fdRate / 100) ** k), [c, n]);
  const [runKey, setRunKey] = useState(0);
  const t = usePlayhead(n, c.msPerYear, runKey, s.played);
  const shown = at >= 2 ? n : t;

  useEffect(() => {
    if (runKey && t >= n && !s.played) save({ played: true });
  }, [t, n, runKey, s.played, save]);

  const lo = 8000;
  const hi = 22000;
  const x = (yr) => PAD.l + (yr / n) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  const at_ = (vals, tt) => {
    const k = Math.min(n - 1, Math.floor(tt));
    const f = tt - k;
    return vals[k] + (vals[k + 1] - vals[k]) * Math.min(1, f);
  };
  const pts = (vals) => {
    const whole = Math.floor(shown);
    const list = vals.slice(0, whole + 1).map((v, k) => `${x(k)},${y(v)}`);
    if (shown > whole && whole < n) list.push(`${x(shown)},${y(at_(vals, shown))}`);
    return list.join(" ");
  };
  const lossYears = c.shares.filter((r) => r < 0).length;
  const doneYears = Math.floor(shown + 1e-9);
  const pick = s.year ?? null;
  const band = at === 2 ? [c.reelYear - 2, c.reelYear] : at === 3 && pick ? [pick - 1, pick] : null;

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <Jars c={c} />
        <p className="wf-foot">{c.texts.foot}</p>
      </div>
    );
  }

  const shareNow = at_(shares, Math.min(shown, n));
  const fdNow = at_(fd, Math.min(shown, n));
  const canPlay = at !== 1 || guessed;

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk9-race">
        <div className="wk9-race-head">
          <span className="wk9-year">Year {Math.min(n, Math.floor(shown))}</span>
          <span className="wk9-legend wk9-legend--sh">{c.texts.sharesLabel}</span>
          <span className="wk9-legend wk9-legend--fd">{c.texts.fd}</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="wk9-chart" role="img" aria-label={`Shares fund ${inr(shares[n])} after ${n} years with ${lossYears} loss years; FD ${inr(fd[n])}`}>
          {[10000, 15000, 20000].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className={v === 10000 ? "wk9-grid is-start" : "wk9-grid"} />
              <text x={PAD.l - 4} y={y(v) + 3} textAnchor="end" className="wk9-tick">
                {inr(v)}
              </text>
            </g>
          ))}
          {band && (
            <motion.rect key={`${band[0]}-${at}`} initial={reduce ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={reduce ? NONE : SOFT} style={{ transformOrigin: "50% 100%" }} x={x(band[0])} y={PAD.t - 6} width={x(band[1]) - x(band[0])} height={H - PAD.t - PAD.b + 6} className={`wk9-band${at === 3 && c.shares[pick - 1] < 0 ? " is-red" : ""}`} />
          )}
          {c.shares.map((r, k) =>
            r < 0 && shown >= k + 1 ? <motion.rect key={k} x={x(k)} y={PAD.t} width={x(k + 1) - x(k)} height={H - PAD.t - PAD.b} className="wk9v-lossband" initial={reduce ? false : { opacity: 0.55 }} animate={{ opacity: 0.12 }} transition={reduce ? NONE : { duration: 0.8 }} /> : null
          )}
          <polyline points={pts(fd)} className="wk9-line wk9-line--fd" />
          <polyline points={pts(shares)} className="wk9-line wk9-line--sh" />
          {shown > 0 && (
            <>
              <circle cx={x(Math.min(shown, n))} cy={y(fdNow)} r="4" className="wk9-dot wk9-dot--fd" />
              {!reduce && shown < n && <circle cx={x(shown)} cy={y(shareNow)} r="10" className="wk9v-glow" />}
              <circle cx={x(Math.min(shown, n))} cy={y(shareNow)} r="5" className="wk9-dot wk9-dot--sh" />
              <text x={x(Math.min(shown, n)) + 8} y={y(shareNow) + 3} className="wk9-val wk9-val--sh">
                {inr(shareNow)}
              </text>
              <text x={x(Math.min(shown, n)) + 8} y={y(fdNow) + (fdNow > shareNow ? -2 : 10)} className="wk9-val wk9-val--fd">
                {inr(fdNow)}
              </text>
            </>
          )}
          {at === 2 && (
            <motion.g className="wk9-reelmark" initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 }}>
              <text x={x(c.reelYear - 0.5)} y={PAD.t + 2} textAnchor="middle">
                the reel's +40%
              </text>
              <path d={`M${x(c.reelYear - 0.5) - 4} ${PAD.t + 6} l4 5 l4 -5 z`} />
            </motion.g>
          )}
        </svg>
        <div className="wk9-years" role="group" aria-label="Each year's result">
          {c.shares.map((r, k) => {
            const yr = k + 1;
            const on = doneYears >= yr;
            const cls = `wk9-yr${on ? " is-in" : ""}${r < 0 ? " is-loss" : ""}${yr === c.reelYear && at === 2 ? " is-reel" : ""}${pick === yr && at === 3 ? " is-pick" : ""}`;
            return at === 3 ? (
              <motion.button key={yr} type="button" className={cls} aria-pressed={pick === yr} whileTap={{ scale: 0.9 }} animate={{ y: pick === yr ? -4 : 0 }} transition={SPRING} onClick={() => save({ year: yr })}>
                <small>Y{yr}</small>
                {pct(r, 0)}
              </motion.button>
            ) : (
              <motion.span
                key={yr}
                className={cls}
                initial={false}
                animate={on && !reduce ? (r < 0 ? { scale: [0.6, 1.15, 1], x: [0, -4, 4, -3, 0] } : { scale: [0.6, 1.15, 1] }) : { scale: 1 }}
                transition={{ duration: 0.45 }}
              >
                <small>Y{yr}</small>
                {on ? pct(r, 0) : "·"}
              </motion.span>
            );
          })}
        </div>
      </div>

      {at === 1 && (
        <>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!canPlay || (runKey && shown < n)} onClick={() => setRunKey((k) => k + 1)}>
            {s.played || runKey ? <PiArrowCounterClockwiseBold aria-hidden="true" /> : <PiPlayFill aria-hidden="true" />} {s.played || runKey ? c.texts.replay : c.texts.play}
          </motion.button>
          <p className={`wf-out${doneYears >= n ? " is-warn" : ""}`} aria-live="polite">
            {!guessed ? c.texts.guess_first : doneYears >= n ? `${fill(c.texts.loss_count, { n: lossYears })} Shares ${inr(shares[n])}, FD ${inr(fd[n])}.` : "Watch the red years."}
          </p>
        </>
      )}
      {at === 2 && (
        <p className="wf-out" aria-live="polite">
          {fill(c.texts.pair, { r: pct((shares[c.reelYear] / shares[c.reelYear - 2] - 1) * 100) })}. {c.texts.pair_note}
        </p>
      )}
      {at === 3 && (
        <FeeOut c={c} pick={pick} />
      )}
      <p className="wf-foot">{c.texts.foot}</p>
    </div>
  );
}

function FeeOut({ c, pick }) {
  const reduce = useReducedMotion();
  if (!pick) return <p className="wf-out">{c.texts.pick}</p>;
  const r = c.shares[pick - 1];
  const v = c.feeJar * (1 + r / 100);
  const fdV = c.feeJar * (1 + c.fdRate / 100);
  const short = c.feeJar - v;
  const scale = (x) => x / (c.feeJar * 1.5);
  return (
    <div className={`wk9-fee wk9v-fee${short > 0 ? " is-short" : ""}`} aria-live="polite">
      <div className="wk9v-fee-jar">
        <Jar level={scale(v)} tint="#7048e8" coins={0} line={scale(c.feeJar)} />
        <small>In shares</small>
        <strong>
          <Num value={v} format={(x) => inr(x)} />
        </strong>
      </div>
      <div className="wk9v-fee-jar">
        <Jar level={scale(fdV)} tint="#fab005" coins={0} line={scale(c.feeJar)} />
        <small>In the FD</small>
        <strong>{inr(fdV)}</strong>
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={pick} initial={reduce ? false : { opacity: 0, y: 6 }} animate={short > 0 && !reduce ? { opacity: 1, y: 0, x: [0, -5, 5, -3, 0] } : { opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <span className="wk9v-feeline" aria-hidden="true" /> {inr(c.feeJar)} fee line. {short > 0 ? fill(c.texts.short, { s: inr(short) }) : c.texts.ok}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
