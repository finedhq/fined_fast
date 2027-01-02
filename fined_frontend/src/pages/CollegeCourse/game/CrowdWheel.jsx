// Round 3's wheel: the people are on it. One hundred places in four rings. In
// year 1 a place is a person, in year 2 a whole counter, in year 3 a hundred
// people. Every look also has its own shape, so colour is never the only sign.
import { motion, useReducedMotion } from "motion/react";
import { PLACE, spotXY } from "./crowdSpots";

const FILL = { off: "none", in: "#5b1fd1", hit: "#dc2626", short: "#dc2626", ok: "#0f766e", ill: "#f59e0b", pool: "#0f766e" };
function Person({ c = "#e9ddff" }) { return <><circle cy="-2.3" r="2.1" fill={c} /><path d="M-3.7 4 Q-3.7 0.4 0 0.4 Q3.7 0.4 3.7 4 Z" fill={c} /></>; }
function Group({ c }) { return <><g transform="translate(-2.5 .3) scale(.68)"><Person c={c} /></g><g transform="translate(2.5 .3) scale(.68)"><Person c={c} /></g><g transform="translate(0 -1) scale(.72)"><Person c={c} /></g></>; }
function Stall({ c = "#e9ddff" }) { return <><path d="M-4.4 -3.6 H4.4 L5 -0.6 H-5 Z" fill={c} /><path d="M-3.8 0.3 H3.8 V3.8 H-3.8 Z" fill={c} opacity=".75" /></>; }
const ICONS = { person: Person, group: Group, stall: Stall };

// The leaf hangs above the wheel and drops to the person who has fallen ill.
function Leaf({ on }) {
  const reduce = useReducedMotion();
  const tip = on == null ? -112 : -PLACE[on].r - 8.5;
  return (
    <motion.g className="km-leaf" initial={false} animate={{ y: tip }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 20 }}>
      <path d="M0 -14 V-260" stroke="#fff3cf" strokeWidth="1.6" />
      <path d="M0 0 Q-7 -8.5 -5.2 -13 Q0 -18.5 5.2 -13 Q7 -8.5 0 0 Z" fill="#16a34a" stroke="#fff3cf" strokeWidth="1.3" /><path d="M0 -2.5 V-12 M0 -7.5 L-2.6 -9.6 M0 -7.5 L2.6 -9.6" stroke="#bbf7d0" strokeWidth=".9" fill="none" strokeLinecap="round" />
    </motion.g>
  );
}

/** marks: 100 of { look, you }. angle = how far the wheel has turned. leaf: show it; on = the person it has dropped to. */
export default function CrowdWheel({ marks, icon = "person", angle = 0, ms = 1800, leaf = false, on = null, label }) {
  const reduce = useReducedMotion();
  const Icon = ICONS[icon];
  return (
    <svg viewBox="-118 -118 236 236" className="km-wheel is-crowd" role="img" aria-label={label}>
      <motion.g initial={false} animate={{ rotate: angle }} transition={reduce ? { duration: 0 } : { duration: ms / 1000, ease: [0.2, 0.6, 0.2, 1] }}>
        <circle r="117" fill="none" />
        <circle r="108" fill="#8a1245" /><circle r="108" fill="none" stroke="#ffb600" strokeWidth="2.5" /><circle r="98.5" fill="#ffb600" /><circle r="96" fill="#1f0d47" />
        {Array.from({ length: 48 }, (_, k) => <path key={k} d="M-4.4 -99.4 H4.4 L0 -106.6 Z" fill={k % 2 ? "#fff3cf" : "#2dd4bf"} transform={`rotate(${k * 7.5 + 3.75})`} />)}
        {[86, 68.5, 51, 33.5].map((r) => <circle key={r} r={r} fill="none" stroke="#4a2f8f" strokeWidth="1" />)}
        {marks.map(({ look, you }, i) => {
          const [x, y] = spotXY(PLACE[i]);
          const red = look === "hit" || look === "short";
          return (
            <g key={i} data-place={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${-(angle % 360)})`}>
              {on === i && <circle r="10" fill="none" stroke="#fff3cf" strokeWidth="1.8" />}
              <motion.g initial={false} animate={{ scale: look === "off" ? 0.62 : red && !reduce ? [1, 1.55, 1.12] : 1, opacity: look === "off" ? 0.5 : 1 }} transition={reduce ? { duration: 0 } : { duration: 0.45 }}>
                <circle r="6.8" fill={FILL[look]} stroke={you ? "#ffe08a" : look === "off" ? "#8b7bb8" : look === "ill" ? "#fff" : "#ffffff40"} strokeWidth={you ? 2.2 : look === "ill" ? 1.6 : 0.8} strokeDasharray={look === "ill" ? "2 1.6" : undefined} />
                {look === "hit" && <path d="M-1.4 -4.2 H1.4 V-1.4 H4.2 V1.4 H1.4 V4.2 H-1.4 V1.4 H-4.2 V-1.4 H-1.4 Z" fill="#fff" />}
                {look === "short" && <path d="M-3.8 -1.3 H3.8 V1.3 H-3.8 Z" fill="#fff" />}
                {!red && look !== "off" && <Icon c={you ? "#ffd76a" : look === "ill" ? "#3b1408" : "#e9ddff"} />}
              </motion.g>
            </g>
          );
        })}
        <circle r="19" fill="#8a1245" stroke="#ffb600" strokeWidth="2" />{Array.from({ length: 8 }, (_, k) => <path key={k} d="M0 0 L-3.6 -8 L0 -16 L3.6 -8 Z" fill={k % 2 ? "#ffb600" : "#2dd4bf"} transform={`rotate(${k * 45})`} />)}<circle r="4" fill="#fff3cf" />
      </motion.g>
      {leaf && <Leaf on={on} />}
    </svg>
  );
}
