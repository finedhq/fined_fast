// The night fair behind the game, and the painted board every screen sits on.
// The sky and weather change with the season.
import { motion, useReducedMotion } from "motion/react";
import { SEASONS } from "./story";

const Kite = ({ x, y, c, d }) => {
  const reduce = useReducedMotion();
  return <g transform={`translate(${x} ${y})`}><motion.g animate={reduce ? undefined : { x: [0, 16, -8, 0], y: [0, -12, 6, 0], rotate: [0, 8, -6, 0] }} transition={{ repeat: Infinity, duration: 7 + d, ease: "easeInOut" }}><path d="M0 -34 L26 0 L0 34 L-26 0 Z" fill={c} /><path d="M0 -34 V34 M-26 0 H26" stroke="#fff" strokeWidth="2" opacity=".7" /><path d="M0 34 q10 14 0 26 q-10 14 4 30" stroke={c} strokeWidth="3" fill="none" /></motion.g></g>;
};
const Burst = ({ x, y, c, d }) => {
  const reduce = useReducedMotion();
  return <g transform={`translate(${x} ${y})`}><motion.g initial={false} animate={reduce ? { scale: 0.8, opacity: 0.8 } : { scale: [0, 1, 1.15], opacity: [0, 1, 0] }} transition={reduce ? { duration: 0 } : { repeat: Infinity, duration: 2.4, delay: d, repeatDelay: 1.4 }}><circle r="62" fill="none" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -18 V-58" stroke={c} strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</motion.g></g>;
};
const Tent = ({ x, w, h, a, b }) => <g transform={`translate(${x} 800)`}><path d={`M${-w / 2} 0 L${-w / 2 + 14} ${-h * 0.5} H${w / 2 - 14} L${w / 2} 0 Z`} fill={a} />{[-2, 0, 2].map((i) => <path key={i} d={`M${(i * w) / 10 - w / 22} 0 L${(i * w) / 11 - w / 24} ${-h * 0.5} H${(i * w) / 11 + w / 24} L${(i * w) / 10 + w / 22} 0 Z`} fill={b} />)}<path d={`M${-w / 2 - 12} ${-h * 0.46} L0 ${-h} L${w / 2 + 12} ${-h * 0.46} Z`} fill={b} /><path d={`M${-w / 6} ${-h * 0.46} L0 ${-h} L${w / 6} ${-h * 0.46} Z`} fill={a} />{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={-w / 2 - 4 + (i * (w + 8)) / 6} cy={-h * 0.45} r={w / 15} fill={i % 2 ? a : b} />)}<path d={`M0 ${-h} v-26 l26 9 l-26 9`} fill="#ffb600" stroke="#ffb600" strokeWidth="3" /></g>;

/** One string of bulbs from (0,y) across, sagging between poles. */
const Bulbs = ({ y, n = 30, sag = 46, c = "#ffe08a" }) => {
  const reduce = useReducedMotion();
  const dip = (x) => y + sag * Math.sin((((x % 480) + 480) % 480) / 480 * Math.PI);
  return <g><path d={`M0 ${y} Q240 ${y + sag * 2} 480 ${y} Q720 ${y + sag * 2} 960 ${y} Q1200 ${y + sag * 2} 1440 ${y}`} stroke="#00000066" strokeWidth="3" fill="none" />{Array.from({ length: n + 1 }, (_, i) => <motion.circle key={i} cx={(i * 1440) / n} cy={dip((i * 1440) / n) + 9} r="7" fill={i % 3 === 1 ? "#ff8fb1" : c} animate={reduce ? undefined : { opacity: [1, 0.45, 1] }} transition={{ repeat: Infinity, duration: 1.6, delay: (i % 3) * 0.5 }} />)}</g>;
};

export function Backdrop({ season = 3 }) {
  const reduce = useReducedMotion();
  const s = SEASONS[season];
  return (
    <svg className="km-sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><linearGradient id={`km-sky${season}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient></defs>
      <motion.rect key={season} width="1440" height="900" fill={`url(#km-sky${season})`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} />
      {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 397) % 1440} cy={(i * 211) % 430} r={i % 4 === 0 ? 2.6 : 1.5} fill="#fff" opacity={season === 2 ? 0.15 : 0.6} />)}
      {season === 1 && <circle cx="1060" cy="560" r="120" fill="#ffb454" opacity=".75" />}
      {season !== 1 && <g><circle cx="1180" cy="190" r="52" fill="#fff3cf" /><circle cx="1160" cy="178" r="46" fill={s.sky[0]} opacity={season === 2 ? 0.2 : 0.35} /></g>}
      {season === 0 && <><Kite x={560} y={190} c="#ff5c8d" d={0} /><Kite x={900} y={250} c="#ffb600" d={1} /><Kite x={250} y={270} c="#2dd4bf" d={2} /><Kite x={1310} y={330} c="#38bdf8" d={1.5} /></>}
      {season === 3 && <><Burst x={300} y={210} c="#ffb600" d={0} /><Burst x={620} y={250} c="#ff8fb1" d={1.2} /><Burst x={1000} y={200} c="#67e8f9" d={2.1} /></>}
      {/* giant wheel */}
      <g transform="translate(250 560)" opacity=".9"><path d="M-10 0 L-110 250 M10 0 L110 250" stroke="#2a1050" strokeWidth="16" /><motion.g animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 60, ease: "linear" }}><circle r="190" fill="none" stroke="#2a1050" strokeWidth="13" /><circle r="150" fill="none" stroke="#2a1050" strokeWidth="5" />{Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30})`}><path d="M0 0 V-190" stroke="#2a1050" strokeWidth="5" /><circle cy="-190" r="17" fill={["#ffb600", "#ff5c8d", "#2dd4bf"][i % 3]} /><circle cy="-150" r="5" fill="#ffe08a" /></g>)}</motion.g></g>
      <Tent x={560} w={220} h={200} a="#c2185b" b="#fff1d0" /><Tent x={1240} w={300} h={260} a="#4100bc" b="#ffcf5c" /><Tent x={930} w={200} h={170} a="#0f766e" b="#fff1d0" />
      {/* crowd */}
      <g fill="#1a0833">{Array.from({ length: 40 }, (_, i) => <g key={i} transform={`translate(${i * 37 + ((i * 13) % 17)} ${836 + ((i * 29) % 22)})`}><circle r="14" cy="-14" /><path d="M-22 40 Q-22 2 0 2 Q22 2 22 40 Z" /></g>)}</g>
      <rect y="852" width="1440" height="60" fill="#1a0833" />
      <Bulbs y={-8} /><Bulbs y={62} n={24} sag={30} c="#ffcf5c" />
      {season === 2 && <g className="km-rain" stroke="#cfe8ff" strokeWidth="3" opacity=".5">{Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${(i * 173) % 1500} ${(i * 331) % 900} l-12 42`} />)}</g>}
    </svg>
  );
}

/** A painted wooden board with marigolds and mango leaves hung across it. */
export function Board({ children, className = "", tone = "", ...rest }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={`km-board ${tone} ${className}`} initial={reduce ? false : { y: -60, opacity: 0, rotate: -2 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 15 }} {...rest}>
      <div className="km-in">{children}</div>
      <i className="km-toran" aria-hidden="true" />
    </motion.div>
  );
}
