// Small drawing pieces shared by the TA scenes: a sparkline, a candle, an
// action button and a "?" box that hides an answer until the guess.
import { motion, useReducedMotion } from "motion/react";
import { NONE, SOFT } from "../waMotion";
import { pointsFor } from "./taMath";

export const GREEN = "#16a34a";
export const RED = "#e11d48";
export const INK = "#1f2937";
export const BLUE = "#1d4ed8";
export const MUTED = "#94a3b8";

export function Spark({ values, w = 240, h = 90, color = BLUE, upto, dot, label, className = "" }) {
  const reduce = useReducedMotion();
  const pts = pointsFor(values, w, h);
  const shown = upto == null ? pts : pts.slice(0, Math.max(1, upto));
  const d = shown.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const last = shown[shown.length - 1];
  return (
    <svg className={`ta-spark ${className}`} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label || "A small made-up price line"}>
      <motion.path d={d} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"
        initial={reduce || upto != null ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.1 }} />
      {dot && last && <circle cx={last[0]} cy={last[1]} r="4" fill={color} />}
    </svg>
  );
}

/** One candle (or bar) at x, drawn on a price scale lo..hi mapped to y top..bottom. */
export function Candle({ o, h, l, c, x, w = 28, lo, hi, top = 10, bottom = 190, kind = "candle", colors = [GREEN, RED], dim, hlWick, hlBody }) {
  const y = (p) => top + (1 - (p - lo) / (hi - lo)) * (bottom - top);
  const col = dim ? MUTED : c >= o ? colors[0] : colors[1];
  const bodyTop = y(Math.max(o, c));
  const bodyH = Math.max(2, Math.abs(y(o) - y(c)));
  if (kind === "bar") {
    return (
      <g stroke={col} strokeWidth="3" strokeLinecap="round">
        <line x1={x} x2={x} y1={y(h)} y2={y(l)} />
        <line x1={x - w / 2} x2={x} y1={y(o)} y2={y(o)} />
        <line x1={x} x2={x + w / 2} y1={y(c)} y2={y(c)} />
      </g>
    );
  }
  return (
    <g>
      <line x1={x} x2={x} y1={y(h)} y2={y(l)} stroke={hlWick ? "#f59e0b" : col} strokeWidth={hlWick ? 5 : 2.5} strokeLinecap="round" />
      <rect x={x - w / 2} y={bodyTop} width={w} height={bodyH} rx="2" fill={col} stroke={hlBody ? "#f59e0b" : "none"} strokeWidth="3" />
    </g>
  );
}

export function Act({ children, onClick, icon: Icon, ghost, disabled }) {
  return (
    <button type="button" className={`wf-act${ghost ? " is-ghost" : ""}`} onClick={onClick} disabled={disabled}>
      {Icon && <Icon aria-hidden="true" />} {children}
    </button>
  );
}

/** Pops in after `delay` seconds. */
export function Pop({ children, delay = 0, className = "", as = "div" }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M className={className} initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={reduce ? NONE : { ...SOFT, delay }}>
      {children}
    </M>
  );
}

export function Hidden({ revealed, children, hint = "Guess first" }) {
  if (revealed) return children;
  return <div className="ta-hidden"><b>?</b><span>{hint}</span></div>;
}
