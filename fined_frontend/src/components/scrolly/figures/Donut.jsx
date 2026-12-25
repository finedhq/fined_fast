// A donut chart for the WinterArc Day 26+ figures: one SVG circle per part,
// drawn with stroke-dasharray so motion can spring each slice's length and
// start smoothly when the parts change. Respects reduced motion.
import { useEffect } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { NONE, SOFT } from "./waMotion";

const R = 62;
const C = 2 * Math.PI * R;

/** A number that springs inside SVG text. */
function SpringText({ value, format }) {
  const reduce = useReducedMotion();
  const mv = useSpring(value, { stiffness: 140, damping: 24 });
  useEffect(() => {
    if (reduce) mv.jump(value);
    else mv.set(value);
  }, [value, reduce, mv]);
  const text = useTransform(mv, format);
  return <motion.tspan>{text}</motion.tspan>;
}

/** parts: [{id, value, tone, label}]; total; centre: a string, or value + format. */
export default function Donut({ parts, total, center, value, format, sub, size = 200 }) {
  const reduce = useReducedMotion();
  const sum = total ?? parts.reduce((s, p) => s + p.value, 0);
  const lens = parts.map((p) => (sum ? (p.value / sum) * C : 0));
  const segs = parts.map((p, i) => ({ ...p, len: lens[i], off: -lens.slice(0, i).reduce((a, b) => a + b, 0) }));
  return (
    <svg viewBox="0 0 200 200" width={size} className="wk26-donut" role="img" aria-label={parts.map((p) => `${p.label} ${Math.round((p.value / (sum || 1)) * 100)}%`).join(", ")}>
      <circle cx="100" cy="100" r={R} className="wk26-ring" />
      {segs.map((p) => (
        <motion.circle
          key={p.id}
          cx="100"
          cy="100"
          r={R}
          className={`wk26-seg is-${p.tone}`}
          transform="rotate(-90 100 100)"
          initial={false}
          animate={{ strokeDasharray: `${p.len} ${C}`, strokeDashoffset: p.off }}
          transition={reduce ? NONE : SOFT}
        />
      ))}
      <text x="100" y="98" textAnchor="middle" className="wk26-center">
        {value != null ? <SpringText value={value} format={format} /> : center}
      </text>
      {sub && <text x="100" y="116" textAnchor="middle" className="wk26-sub">{sub}</text>}
    </svg>
  );
}
