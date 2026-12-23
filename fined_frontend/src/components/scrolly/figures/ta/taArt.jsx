// Drawing kit for the TA story scenes (Modules 4 on): a warm stage, Arjun,
// a phone, a row of candles and a line. Everything is plain SVG and jumps to
// its end state when the reader prefers reduced motion.
import { motion, useReducedMotion } from "motion/react";
import { NONE, SOFT, SPRING } from "../waMotion";
import { BLUE, GREEN, RED } from "./taKit";
import { pointsFor } from "./taMath";

/** The drawn stage: a soft panel with one SVG inside. */
export function Stage({ w = 340, h = 200, label, children, sky }) {
  return (
    <div className={`ta-panel${sky ? ` is-${sky}` : ""}`}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>{children}</svg>
    </div>
  );
}

export function T({ x, y, children, size = 13, anchor = "middle", fill = "#334155", weight = 700 }) {
  return <text x={x} y={y} textAnchor={anchor} fill={fill} style={{ fontSize: size, fontWeight: weight }}>{children}</text>;
}

const MOUTH = {
  happy: "M-5,5 Q0,11 5,5",
  sad: "M-5,9 Q0,3 5,9",
  flat: "M-4,7 L4,7",
  wow: "M-2.5,7 a2.5,3 0 1,0 5,0 a2.5,3 0 1,0 -5,0",
};
/** A small drawn person, standing with feet at 0,0 (about 78 tall). */
export function Person({ x = 0, y = 0, scale = 1, mood = "flat", shirt = BLUE, hair = "#1f2937", skin = "#d9a074", armL = 0, armR = 0, bun, flip }) {
  const reduce = useReducedMotion();
  const arm = (side, deg) => (
    <g transform={`translate(${side * 12} -40)`}>
      <motion.g animate={{ rotate: deg }} initial={false} transition={reduce ? NONE : SPRING}>
        <circle r="24" fill="transparent" />
        <line x1="0" y1="0" x2={side * 3} y2="20" stroke={shirt} strokeWidth="7" strokeLinecap="round" />
        <circle cx={side * 3.4} cy="23" r="4" fill={skin} />
      </motion.g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <line x1="-5" y1="-16" x2="-6" y2="-2" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
      <line x1="5" y1="-16" x2="6" y2="-2" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
      <rect x="-13" y="-46" width="26" height="32" rx="9" fill={shirt} />
      {arm(-1, armL)}
      {arm(1, armR)}
      <circle cy="-60" r="14" fill={skin} />
      <path d="M-14,-61 a14,14 0 0,1 28,0 q-6,-8 -14,-7 q-8,-1 -14,7 z" fill={hair} />
      {bun && <circle cx="0" cy="-77" r="6" fill={hair} />}
      <circle cx="-5" cy="-60" r="1.7" fill="#1f2937" />
      <circle cx="5" cy="-60" r="1.7" fill="#1f2937" />
      <path d={MOUTH[mood] || MOUTH.flat} transform="translate(0 -61)" fill="none" stroke="#1f2937" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

/** A phone with a white screen; children are drawn from the screen's top left. */
export function PhoneArt({ x, y, w = 96, h = 132, glow, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="12" fill="#0f172a" stroke={glow ? "#f59e0b" : "none"} strokeWidth="4" />
      <rect x="6" y="10" width={w - 12} height={h - 20} rx="5" fill="#fff" />
      <g transform="translate(6 10)">{children}</g>
    </g>
  );
}

/** A row of real candles from the made-up data, popping in one by one. */
export function MiniCandles({ bars, x = 0, y = 0, w, h, lo, hi, gap = 0.3, stagger = 0.04, delay = 0, dim, max }) {
  const reduce = useReducedMotion();
  const min = lo ?? Math.min(...bars.map((b) => b.low));
  const top = hi ?? Math.max(...bars.map((b) => b.high));
  const at = (p) => y + (1 - (p - min) / (top - min || 1)) * h;
  const step = w / Math.max(bars.length, max || 0);
  const bw = Math.max(1.4, step * (1 - gap));
  return (
    <g>
      {bars.map((b, i) => {
        const cx = x + step * (i + 0.5);
        const col = b.close >= b.open ? GREEN : RED;
        const t = at(Math.max(b.open, b.close));
        return (
          <motion.g key={b.time} initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: dim && dim(i) ? 0.25 : 1, y: 0 }} transition={reduce ? NONE : { ...SOFT, delay: delay + i * stagger }}>
            <line x1={cx} x2={cx} y1={at(b.high)} y2={at(b.low)} stroke={col} strokeWidth={Math.max(1, bw / 8)} />
            <rect x={cx - bw / 2} y={t} width={bw} height={Math.max(1.4, at(Math.min(b.open, b.close)) - t)} rx={Math.min(2, bw / 4)} fill={col} />
          </motion.g>
        );
      })}
    </g>
  );
}

/** A price line that draws itself. */
export function LineArt({ values, x = 0, y = 0, w, h, color = BLUE, width = 2.4, delay = 0, dur = 1.1, lo, hi, upto }) {
  const reduce = useReducedMotion();
  const pts = pointsFor(values, w, h, 2, lo, hi);
  const shown = upto == null ? pts : pts.slice(0, Math.max(1, upto));
  const d = shown.map(([a, b], i) => `${i ? "L" : "M"}${(a + x).toFixed(1)},${(b + y).toFixed(1)}`).join(" ");
  return (
    <motion.path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round"
      initial={reduce || upto != null ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: dur, delay }} />
  );
}

/** A speech bubble with a tail pointing down. */
export function Bubble({ x, y, w = 96, children, delay = 0, tone = "#fff" }) {
  const reduce = useReducedMotion();
  return (
    <motion.g initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay }}>
      <path d={`M${x - 5},${y + 11} L${x},${y + 20} L${x + 7},${y + 11} Z`} fill={tone} stroke="#cbd5e1" />
      <rect x={x - w / 2} y={y - 13} width={w} height="26" rx="13" fill={tone} stroke="#cbd5e1" />
      <rect x={x - 8} y={y + 8} width="18" height="4" fill={tone} />
      <T x={x} y={y + 4.5} size={12}>{children}</T>
    </motion.g>
  );
}

/** One row of choices under a scene. options: [[key, label], …] */
export function Seg({ options, value, onChange, label }) {
  return (
    <div className="ta-seg" role="group" aria-label={label}>
      {options.map(([k, l]) => (
        <button key={k} type="button" aria-pressed={value === k} className={value === k ? "is-on" : ""} onClick={() => onChange(k)}>{l}</button>
      ))}
    </div>
  );
}
