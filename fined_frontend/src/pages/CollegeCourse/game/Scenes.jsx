// One drawn scene for each thing the wheel can bring. The action sits in
// 400 x 200; the background runs 60 wider on both sides for wide screens.
import { motion, useReducedMotion } from "motion/react";
import { Arjun, Mother, Scooter } from "../../../components/scrolly/figures/cc6Art";

const P = ({ x, y, k = 0.7, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g>;
const pop = (reduce, delay = 0.25) => ({ initial: reduce ? false : { scale: 0 }, animate: { scale: 1 }, transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 13, delay } });

function Doctor({ reduce }) {
  return <>
    <rect x="-60" width="520" height="200" fill="#c9f2ea" /><rect y="166" x="-60" width="520" height="34" fill="#8fd3c6" />
    <rect x="232" y="26" width="140" height="140" fill="#fff" stroke="#0f766e" strokeWidth="4" /><rect x="222" y="14" width="160" height="34" rx="5" fill="#0f766e" /><text x="302" y="37" textAnchor="middle" className="km-sign">CLINIC</text><rect x="286" y="82" width="48" height="84" fill="#a7e3d8" stroke="#0f766e" strokeWidth="3" /><rect x="244" y="64" width="30" height="30" fill="#ffe9a8" stroke="#0f766e" strokeWidth="3" />
    <P x={110} y={178} k={0.74}><Arjun mood="sick" /></P>
    <g transform="translate(184 166)"><path d="M-13 -30 H13 L9 0 H-9 Z" fill="#c97b3d" stroke="#7a3f12" strokeWidth="2.5" /><ellipse cy="-30" rx="13" ry="4" fill="#7a3f12" />{[-5, 5].map((x, i) => <motion.path key={x} d={`M${x} -38 q5 -8 0 -15 q-5 -7 0 -14`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" animate={reduce ? undefined : { y: [0, -7, 0], opacity: [0.9, 0.3, 0.9] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }} />)}</g>
    <g transform="translate(40 54)"><motion.g {...pop(reduce)}><circle r="25" fill="#fff" stroke="#ef4444" strokeWidth="4" /><text y="7" textAnchor="middle" className="km-scene-b">102°</text></motion.g></g>
  </>;
}
function Phone({ reduce }) {
  return <>
    <rect x="-60" width="520" height="200" fill="#dbeafe" /><rect y="40" x="-60" width="520" height="86" fill="#1d4ed8" /><rect y="52" x="-60" width="520" height="10" fill="#fbbf24" />{[-68, 14, 96, 178, 260, 342, 424].map((x) => <rect key={x} x={x} y="70" width="52" height="30" rx="4" fill="#bfdbfe" stroke="#1e3a8a" strokeWidth="3" />)}
    <rect y="126" x="-60" width="520" height="74" fill="#a8a29e" /><rect y="126" x="-60" width="520" height="9" fill="#fde047" />
    <rect x="18" y="8" width="118" height="26" rx="4" fill="#fde047" stroke="#171321" strokeWidth="2.5" /><text x="77" y="27" textAnchor="middle" className="km-scene-b is-sm">PLATFORM 2</text>
    <P x={92} y={190} k={0.72}><Arjun mood="worried" arms="up" /></P>
    <g transform="translate(262 148)"><motion.g initial={reduce ? false : { y: -120, rotate: -80 }} animate={{ y: 0, rotate: 14 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 9, delay: 0.2 }}><rect x="-34" y="-58" width="68" height="104" rx="11" fill="#171321" /><rect x="-27" y="-46" width="54" height="78" fill="#67e8f9" /><motion.path d="M-27 -30 L-6 -12 L-17 4 L8 12 L2 32 M-6 -12 L14 -30 L27 -22 M8 12 L27 4 M-17 4 L-27 12" stroke="#fff" strokeWidth="3.4" fill="none" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.5 }} /></motion.g></g>
    {[[206, 120], [322, 112], [330, 176], [200, 180]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l9 -4 -3 10 Z`} fill="#67e8f9" stroke="#0e7490" strokeWidth="1.5" />)}
  </>;
}
function Repair({ reduce }) {
  return <>
    <rect x="-60" width="520" height="200" fill="#ffe3c2" /><path d="M-60 100 Q60 60 160 88 T460 76 V130 H-60 Z" fill="#d9a066" /><rect y="122" x="-60" width="520" height="78" fill="#57506b" /><path d="M-60 160 H460" stroke="#fff" strokeWidth="5" strokeDasharray="34 26" />
    <ellipse cx="236" cy="172" rx="58" ry="17" fill="#2b2338" /><ellipse cx="236" cy="169" rx="44" ry="10" fill="#6b8fb5" />
    <g transform="translate(160 158)"><motion.g initial={reduce ? false : { rotate: 0, x: 60 }} animate={{ rotate: -17, x: 0 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 7, delay: 0.2 }}><g transform="scale(.98)"><Scooter /></g></motion.g></g>
    <g transform="translate(334 148)"><motion.g animate={reduce ? undefined : { rotate: 360 }} transition={{ repeat: Infinity, duration: 3.2, ease: "linear" }}><circle r="18" fill="#171321" /><circle r="7" fill="#d8d3e2" /><path d="M0 -13 V13 M-13 0 H13" stroke="#57506b" strokeWidth="2" /></motion.g></g>
    <P x={80} y={190} k={0.72}><Arjun mood="worried" /></P>
    <g transform="translate(322 20)"><path d="M0 0 h62 v34 h-62 Z" fill="#fff" stroke="#171321" strokeWidth="3" /><path d="M31 34 V90" stroke="#171321" strokeWidth="5" /><text x="31" y="23" textAnchor="middle" className="km-scene-b is-sm">SLOW</text></g>
  </>;
}
function Theft({ reduce }) {
  return <>
    <rect x="-60" width="520" height="200" fill="#2a2150" /><circle cx="350" cy="34" r="17" fill="#fff3cf" /><rect y="160" x="-60" width="520" height="40" fill="#4b4368" />
    {[["#c2185b", 8], ["#0f766e", 112], ["#b45309", 216]].map(([c, x]) => <g key={x} transform={`translate(${x} 42)`}><rect y="24" width="96" height="94" fill="#3b3162" /><rect x="8" y="48" width="80" height="70" fill="#7d7594" /><path d="M8 58 h80 M8 70 h80 M8 82 h80 M8 94 h80 M8 106 h80" stroke="#5e5578" strokeWidth="3" /><path d="M-4 24 L4 6 H92 L100 24 Z" fill={c} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={6 + i * 21} cy="25" r="10" fill={i % 2 ? "#fff1d0" : c} />)}</g>)}
    <g transform="translate(146 172)" opacity=".9"><path d="M78 -22 Q72 -62 104 -66 H134 Q152 -62 150 -34 Q148 -20 134 -20 H84 Z M22 -102 L34 -106 Q50 -66 48 -30 H84 V-20 H40 Q34 -22 34 -34 Q36 -70 22 -102 Z" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="7 7" /><circle cx="24" cy="-14" r="15" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="7 7" /><circle cx="128" cy="-14" r="15" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="7 7" /></g>
    <motion.g initial={reduce ? { x: 306, opacity: 1 } : { x: 190, opacity: 1 }} animate={{ x: 318 }} transition={reduce ? { duration: 0 } : { duration: 1.1, ease: "easeOut", delay: 0.15 }}><g transform="translate(72 176) scale(-.52 .52)"><Scooter /><g transform="translate(108 -74)"><circle cy="-46" r="17" fill="#171321" /><path d="M-22 0 Q-22 -32 0 -32 Q22 -32 22 0 L8 30 H-10 Z" fill="#171321" /><path d="M-10 -20 L-62 -32" stroke="#171321" strokeWidth="11" strokeLinecap="round" /><path d="M-15 -50 h30" stroke="#fff" strokeWidth="6" /></g></g></motion.g>
    <P x={76} y={192} k={0.72}><Arjun mood="worried" arms="up" /></P>
  </>;
}
function Hospital({ reduce, mother }) {
  return <>
    <rect x="-60" width="520" height="200" fill="#e0f2fe" /><rect y="160" x="-60" width="520" height="40" fill="#bcd9ee" />
    <rect x="22" y="22" width="76" height="60" rx="4" fill="#fff" stroke="#7aa7c7" strokeWidth="4" /><path d="M60 22 V82 M22 52 H98" stroke="#7aa7c7" strokeWidth="3" />
    <g transform="translate(326 30)"><rect width="62" height="48" rx="6" fill="#171321" /><motion.path d="M6 26 H18 L24 10 L32 40 L38 26 H56" stroke="#34d399" strokeWidth="3.4" fill="none" initial={false} animate={reduce ? { pathLength: 1 } : { pathLength: [0, 1] }} transition={reduce ? { duration: 0 } : { repeat: Infinity, duration: 1.5 }} /><path d="M31 48 V132" stroke="#57506b" strokeWidth="5" /></g>
    <path d="M118 104 V178 M314 128 V178" stroke="#57506b" strokeWidth="8" strokeLinecap="round" /><rect x="118" y="134" width="198" height="20" rx="6" fill="#fff" stroke="#7aa7c7" strokeWidth="3" /><rect x="122" y="112" width="50" height="24" rx="10" fill="#fff" stroke="#7aa7c7" strokeWidth="3" />
    <g transform="translate(286 128) rotate(-90) scale(.66)"><Arjun mood="hurt" /></g><path d="M196 136 Q200 104 236 108 H300 Q314 110 314 136 Z" fill="#60a5fa" /><path d="M196 136 Q198 120 208 113 L214 136 Z" fill="#dbeafe" />
    <path d="M262 24 V70 M248 24 H276" stroke="#57506b" strokeWidth="4" /><rect x="250" y="28" width="22" height="30" rx="5" fill="#fecaca" stroke="#ef4444" strokeWidth="2.5" />
    {mother && <P x={62} y={186} k={0.66}><Mother /></P>}
    <g transform="translate(206 44)"><motion.g {...pop(reduce)}><circle r="24" fill="#ef4444" /><path d="M-5 -14 h10 v9 h9 v10 h-9 v9 h-10 v-9 h-9 v-10 h9 Z" fill="#fff" /></motion.g></g>
  </>;
}
function Quiet({ reduce, season }) {
  return <>
    <rect x="-60" width="520" height="200" fill={["#c7d2fe", "#fed7aa", "#bae6fd", "#ddd6fe"][season]} /><rect y="150" x="-60" width="520" height="50" fill="#b8683b" /><path d="M-60 150 h520 M-40 150 v50 M440 150 v50 M40 150 v50 M120 150 v50 M200 150 v50 M280 150 v50 M360 150 v50 M-60 175 h520" stroke="#8f4b25" strokeWidth="3" />
    <P x={150} y={182} k={0.74}><Arjun mood="happy" arms={season === 0 ? "up" : "down"} /></P>
    {season === 0 && <><path d="M182 42 Q240 60 312 44" stroke="#57506b" strokeWidth="2" fill="none" /><motion.g animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}><path d="M312 16 L338 44 L312 72 L286 44 Z" fill="#ef4444" /><path d="M312 16 V72 M286 44 H338" stroke="#fff" strokeWidth="3" /></motion.g></>}
    {season === 1 && <g transform="translate(280 140)">{[[-30, 0], [0, 0], [30, 0], [-15, -24], [15, -24], [0, -46]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><ellipse rx="17" ry="14" fill="#fbbf24" stroke="#b45309" strokeWidth="2.5" /><path d="M0 -13 q7 -9 14 -6" stroke="#15803d" strokeWidth="4" fill="none" /></g>)}</g>}
    {season === 2 && <><g stroke="#3b82f6" strokeWidth="4" strokeLinecap="round">{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${20 + i * 25} ${14 + ((i * 37) % 70)} l-5 18`} />)}</g><g transform="translate(290 150)"><ellipse rx="46" ry="10" fill="#fff" stroke="#57506b" strokeWidth="2.5" />{[-24, -8, 10, 26].map((x, i) => <circle key={x} cx={x} cy={-8 - (i % 2) * 7} r="12" fill="#d97706" stroke="#92400e" strokeWidth="2.5" />)}</g></>}
    {season === 3 && <><path d="M0 22 Q100 56 200 22 T400 22" stroke="#57506b" strokeWidth="3" fill="none" />{Array.from({ length: 13 }, (_, i) => <motion.circle key={i} cx={12 + i * 31} cy={[30, 40, 44, 40, 30, 24, 22, 28, 36, 40, 38, 32, 26][i]} r="8" fill={["#ffb600", "#ff5c8d", "#22c55e"][i % 3]} animate={reduce ? undefined : { opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1.4, delay: (i % 3) * 0.4 }} />)}<g transform="translate(290 148)"><path d="M-26 -10 Q0 16 26 -10 Z" fill="#b45309" /><path d="M0 -12 q-10 -14 0 -28 q10 14 0 28" fill="#ffb600" /></g></>}
  </>;
}

const SCENE = { doctor: Doctor, phone: Phone, repair: Repair, theft: Theft, hospital: Hospital, none: Quiet };
export default function Scene({ event, season, mother }) {
  const reduce = useReducedMotion();
  const S = SCENE[event];
  return <svg viewBox="-60 0 520 200" preserveAspectRatio="xMidYMid slice" className="km-scene" aria-hidden="true"><S reduce={reduce} season={season} mother={mother} /></svg>;
}
