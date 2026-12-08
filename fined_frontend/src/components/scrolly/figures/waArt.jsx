// Shared drawing + motion bits for the WinterArc v2 figures (Day 9 on):
// a number that springs to its value, a ₹ coin, and the Kulhad chai
// shop drawing. Spring presets live in waMotion.js. Everything respects reduced motion.
import { useEffect } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

/** A number that springs to `value` (jumps when reduced motion is on). */
export function Num({ value, format }) {
  const reduce = useReducedMotion();
  const mv = useSpring(value, { stiffness: 140, damping: 24 });
  useEffect(() => {
    if (reduce) mv.jump(value);
    else mv.set(value);
  }, [value, reduce, mv]);
  const text = useTransform(mv, format);
  return <motion.span>{text}</motion.span>;
}

/** A gold ₹ coin centred on 0,0 (SVG). */
export function Coin({ r = 9, label = "₹" }) {
  return (
    <>
      <circle r={r} className="wa-coin" />
      <text y={r * 0.38} textAnchor="middle" className="wa-coin-t" style={{ fontSize: r * 1.05 }}>
        {label}
      </text>
    </>
  );
}

/** The Kulhad chai shop, drawn in a 200×200 box. */
export function ShopArt() {
  const stripes = Array.from({ length: 8 }, (_, i) => i);
  return (
    <g>
      <rect width="200" height="200" fill="#fff4e6" />
      <circle cx="166" cy="30" r="14" fill="#ffd43b" />
      <rect x="16" y="64" width="168" height="126" rx="6" fill="#ffc078" />
      <rect x="54" y="28" width="92" height="26" rx="6" fill="#7c3f00" />
      <text x="100" y="46" textAnchor="middle" className="wk10v-sign">
        KULHAD
      </text>
      <line x1="70" y1="54" x2="70" y2="64" stroke="#7c3f00" strokeWidth="3" />
      <line x1="130" y1="54" x2="130" y2="64" stroke="#7c3f00" strokeWidth="3" />
      {stripes.map((i) => (
        <rect key={i} x={12 + i * 22} y="64" width="22" height="22" fill={i % 2 ? "#fff4e6" : "#d9480f"} />
      ))}
      {stripes.map((i) => (
        <circle key={`s${i}`} cx={23 + i * 22} cy="86" r="11" fill={i % 2 ? "#fff4e6" : "#d9480f"} />
      ))}
      <rect x="28" y="112" width="86" height="58" rx="4" fill="#fff9db" stroke="#7c3f00" strokeWidth="3" />
      <rect x="28" y="160" width="86" height="10" fill="#7c3f00" />
      {[38, 62, 86].map((x) => (
        <g key={x}>
          <path d={`M${x} 140 L${x + 18} 140 L${x + 15} 160 L${x + 3} 160 Z`} fill="#b5532a" />
          <path d={`M${x + 6} 134 q4 -6 0 -12 M${x + 12} 134 q4 -6 0 -12`} stroke="#adb5bd" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <rect x="128" y="108" width="42" height="82" rx="4" fill="#7c3f00" />
      <circle cx="161" cy="150" r="3" fill="#ffd43b" />
      <rect y="188" width="200" height="12" fill="#dee2e6" />
    </g>
  );
}
