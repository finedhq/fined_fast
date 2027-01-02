// The things that belong to this fair: the string puppet who explains, the clay
// gullak that holds the money, the rope that turns the wheel, the four season
// flags, and the wheel's stand.
import { motion, useReducedMotion } from "motion/react";
import { Num } from "../../../components/scrolly/figures/waArt";
import { SEASONS } from "./story";

const SWING = { type: "tween", ease: "easeInOut" };

/** A kathputli: no legs, a wide skirt, and strings that go up out of sight. */
export function Puppet({ talk = false, flip = false, color = "#c2185b" }) {
  const reduce = useReducedMotion();
  const live = !reduce;
  const arm = (a, b) => (live ? { d: talk ? [a, b, a] : [a, a] } : { d: a });
  const loop = (duration, delay = 0) => (live ? { ...SWING, repeat: talk ? 3 : 0, duration, delay } : { duration: 0 });
  return (
    <svg viewBox="0 0 240 470" className="km-puppet" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <motion.g style={{ transformOrigin: "120px 0px" }} animate={live ? { rotate: [-2.2, 2.2, -2.2] } : { rotate: 0 }} transition={live ? { ...SWING, repeat: Infinity, duration: 4.4 } : { duration: 0 }}>
        <path d="M120 -700 V150" stroke="#ffe9b8" strokeWidth="2.5" />
        <motion.path initial={false} animate={arm("M58 -700 L44 236", "M58 -700 L30 186")} transition={loop(1)} stroke="#ffe9b8" strokeWidth="2" fill="none" />
        <motion.path initial={false} animate={arm("M182 -700 L198 236", "M182 -700 L208 168")} transition={loop(1, 0.2)} stroke="#ffe9b8" strokeWidth="2" fill="none" />
        {/* skirt */}
        <path d="M94 300 Q120 290 146 300 L206 440 Q120 466 34 440 Z" fill={color} />
        {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 9} 298 Q${120 + i * 22} 370 ${120 + i * 36} ${450 - Math.abs(i) * 4}`} stroke="#00000030" strokeWidth="3" fill="none" />)}
        <path d="M43 420 Q120 446 197 420 L206 440 Q120 466 34 440 Z" fill="#ffb600" /><path d="M58 384 Q120 406 182 384 L186 395 Q120 418 54 395 Z" fill="#2dd4bf" />
        {[62, 91, 120, 149, 178].map((x, i) => <circle key={x} cx={x} cy={[436, 443, 446, 443, 436][i]} r="5" fill="#fff" stroke={color} strokeWidth="2" />)}
        {/* body and arms */}
        <path d="M88 222 Q120 208 152 222 L148 304 Q120 312 92 304 Z" fill="#4100bc" /><path d="M92 292 Q120 300 148 292 V304 Q120 312 92 304 Z" fill="#ffb600" /><path d="M104 216 L120 236 L136 216 Z" fill="#a86538" />
        <motion.path initial={false} animate={arm("M92 230 Q62 246 46 240", "M92 230 Q58 222 32 190")} transition={loop(1)} stroke="#4100bc" strokeWidth="18" strokeLinecap="round" fill="none" />
        <motion.path initial={false} animate={arm("M148 230 Q178 246 196 240", "M148 230 Q184 216 206 172")} transition={loop(1, 0.2)} stroke="#4100bc" strokeWidth="18" strokeLinecap="round" fill="none" />
        <motion.circle r="9" fill="#a86538" initial={false} animate={live && talk ? { cx: [42, 29, 42], cy: [240, 186, 240] } : { cx: 42, cy: 240 }} transition={loop(1)} />
        <motion.circle r="9" fill="#a86538" initial={false} animate={live && talk ? { cx: [200, 209, 200], cy: [240, 168, 240] } : { cx: 200, cy: 240 }} transition={loop(1, 0.2)} />
        {/* veil, long carved face */}
        <path d="M68 156 Q66 84 120 80 Q174 84 172 156 Q176 218 158 246 L146 214 H94 L82 246 Q64 218 68 156 Z" fill="#ffb600" /><path d="M76 158 Q74 92 120 88 Q166 92 164 158" stroke="#e11d62" strokeWidth="6" fill="none" />
        <rect x="110" y="196" width="20" height="26" rx="6" fill="#8f5730" />
        <path d="M84 146 Q84 102 120 102 Q156 102 156 146 Q156 190 120 212 Q84 190 84 146 Z" fill="#b87545" /><path d="M84 144 Q86 104 120 102 Q154 104 156 144 Q146 120 120 118 Q94 120 84 144 Z" fill="#1d1526" />
        <path d="M120 102 V124" stroke="#ffcf5c" strokeWidth="3" /><circle cx="120" cy="128" r="5" fill="#ef4444" stroke="#ffcf5c" strokeWidth="2" />
        {[101, 139].map((x) => <g key={x}><path d={`M${x - 14} 152 Q${x} 138 ${x + 14} 152 Q${x} 164 ${x - 14} 152 Z`} fill="#fff" stroke="#1d1526" strokeWidth="3" /><circle cx={x} cy="151" r="5" fill="#1d1526" /><path d={`M${x - 14} 138 Q${x} 128 ${x + 14} 138`} stroke="#1d1526" strokeWidth="4" fill="none" strokeLinecap="round" /></g>)}
        <path d="M120 152 L114 174 H124" stroke="#8f5730" strokeWidth="3.4" fill="none" strokeLinejoin="round" /><circle cx="112" cy="176" r="5.5" fill="none" stroke="#ffcf5c" strokeWidth="2.4" />
        <motion.path initial={false} animate={live && talk ? { d: ["M110 188 Q120 194 130 188 Q120 190 110 188", "M110 186 Q120 204 130 186 Q120 184 110 186", "M110 188 Q120 194 130 188 Q120 190 110 188"] } : { d: "M110 188 Q120 198 130 188 Q120 190 110 188" }} transition={live && talk ? { repeat: 7, duration: 0.42 } : { duration: 0 }} fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
        {[80, 160].map((x) => <g key={x}><circle cx={x} cy="176" r="6" fill="#ffcf5c" /><path d={`M${x - 6} 184 h12 l-6 12 Z`} fill="#ffcf5c" /></g>)}
        <path d="M94 218 Q120 246 146 218" stroke="#ffcf5c" strokeWidth="5" strokeDasharray="1 8" strokeLinecap="round" fill="none" />
      </motion.g>
    </svg>
  );
}

/** A clay gullak. level 0 to 1 is how full it is; below zero it stands empty. */
export function Gullak({ level = 0.5, value, format, label = "Savings", redLabel = "Owes" }) {
  const reduce = useReducedMotion();
  const red = value < 0;
  const top = 128 - 84 * Math.max(0, Math.min(1, level));
  return (
    <div className={`km-gullak${red ? " is-red" : ""}`}>
      <svg viewBox="0 0 160 150" aria-hidden="true">
        <defs><clipPath id="km-pot"><path d="M80 34 Q134 36 138 88 Q138 126 104 138 H56 Q22 126 22 88 Q26 36 80 34 Z" /></clipPath></defs>
        <ellipse cx="80" cy="142" rx="56" ry="7" fill="#0006" />
        <path d="M80 30 Q140 32 144 88 Q144 132 106 144 H54 Q16 132 16 88 Q20 32 80 30 Z" fill="#c2571f" />
        <g clipPath="url(#km-pot)"><rect x="16" y="30" width="128" height="114" fill="#6b2a0c" />
          <motion.g initial={false} animate={{ y: top }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 15 }}><rect x="10" width="140" height="150" y="6" fill="#ffb600" />{Array.from({ length: 21 }, (_, i) => <ellipse key={i} cx={24 + (i % 7) * 19 + (i > 6 ? 8 : 0)} cy={6 + Math.floor(i / 7) * 13} rx="12" ry="6" fill="#ffd76a" stroke="#b06f00" strokeWidth="2" />)}</motion.g></g>
        <path d="M80 30 Q140 32 144 88 Q144 132 106 144 H54 Q16 132 16 88 Q20 32 80 30 Z M80 46 Q32 48 32 88 Q32 120 60 130 H100 Q128 120 128 88 Q128 48 80 46 Z" fill="#c2571f" fillRule="evenodd" />
        {[[28, 62], [22, 90], [30, 116], [132, 62], [138, 90], [130, 116]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.6" fill="#fff3cf" />)}
        <path d="M58 30 Q60 14 80 14 Q100 14 102 30 Z" fill="#a84515" /><rect x="66" y="20" width="28" height="5" rx="2.5" fill="#2a0a1c" />
      </svg>
      <p><small>{red ? redLabel : label}</small><strong><Num value={Math.abs(value)} format={format} /></strong></p>
    </div>
  );
}

/** The rope that turns the wheel. */
export function Rope({ onPull, disabled, label = "Pull the rope" }) {
  return (
    <button type="button" className="km-rope" disabled={disabled} onClick={onPull}>
      <svg viewBox="0 0 60 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M30 0 V352" stroke="#8a5a1f" strokeWidth="13" /><path d="M30 0 V352" stroke="#f0c987" strokeWidth="9" strokeDasharray="9 5" /><path d="M14 346 H46 L50 364 H10 Z" fill="#e11d62" />{[14, 22, 30, 38, 46].map((x) => <path key={x} d={`M${x} 362 V398`} stroke="#ffb600" strokeWidth="6" strokeLinecap="round" />)}</svg>
      <span>{label}</span>
    </button>
  );
}

const FLAG = [
  <g key="k"><g transform="rotate(24)"><path d="M0 -14 L10 -2 L0 9 L-10 -2 Z" fill="#fff" /><path d="M0 -14 L10 -2 H-10 Z" fill="#fde047" /><path d="M0 9 L5 15 H-5 Z" fill="#fff" /></g></g>,
  <g key="m"><path d="M-9 2 Q-9 -11 3 -11 Q13 -9 9 3 Q4 13 -3 12 Q-9 10 -9 2 Z" fill="#fff" /><path d="M3 -11 q1 -6 8 -6 q-1 6 -8 6" fill="#bbf7d0" /></g>,
  <g key="u"><path d="M-13 1 A13 13 0 0 1 13 1 Q8 -2 6.5 1 Q3 -2 0 1 Q-3 -2 -6.5 1 Q-8 -2 -13 1 Z" fill="#fff" /><path d="M0 1 V11 q0 3 -4 2" stroke="#fff" strokeWidth="2.4" fill="none" /></g>,
  <g key="d"><path d="M-12 2 H12 Q8 12 0 12 Q-8 12 -12 2 Z" fill="#fff" /><path d="M0 1 Q-6 -6 0 -14 Q6 -6 0 1 Z" fill="#ffe08a" /></g>,
];
const CLOTH = ["#0ea5e9", "#ea580c", "#4338ca", "#be185d"];

/** Four flags, one for each turn of the year. at = the turn now; 4 = year over. */
export function Flags({ at }) {
  const reduce = useReducedMotion();
  return (
    <svg className="km-flags" viewBox="0 0 232 66" role="img" aria-label={at > 3 ? "The year is over" : `Turn ${at + 1} of 4, ${SEASONS[at].name}`}>
      <path d="M0 6 Q116 20 232 6" stroke="#ffe9b8" strokeWidth="3" fill="none" />
      {FLAG.map((icon, i) => (
        <g key={i} transform={`translate(${30 + i * 57} ${i === 0 || i === 3 ? 10 : 13})`}>
          <motion.g initial={false} animate={i === at && !reduce ? { rotate: [-4, 5, -4] } : { rotate: 0 }} transition={i === at && !reduce ? { repeat: Infinity, duration: 1.6, ease: "easeInOut" } : { duration: 0 }} style={{ transformOrigin: "0px 0px" }}>
            <path d="M-23 0 H23 V34 L0 50 L-23 34 Z" fill={i <= at ? CLOTH[i] : "#33205a"} stroke={i === at ? "#ffe08a" : "#ffffff55"} strokeWidth={i === at ? 3.5 : 2} />
            <g transform="translate(0 19)" opacity={i <= at ? 1 : 0.45}>{icon}</g>
            {i < at && <g transform="translate(17 2)"><circle r="8" fill="#067a57" /><path d="M-4 0 L-1 3 L4 -3" stroke="#fff" strokeWidth="2.4" fill="none" /></g>}
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

/** The wooden stand and the peg at the top that points at the result. */
export function Stand() {
  return (
    <svg className="km-stand" viewBox="-118 -118 236 290" aria-hidden="true">
      <path d="M-8 0 L-74 166 H-54 L0 24 L54 166 H74 L8 0 Z" fill="#5b2410" /><path d="M-62 134 H62 V146 H-62 Z" fill="#7a3412" /><path d="M-90 162 H90 V172 H-90 Z" fill="#3b1408" />
    </svg>
  );
}
export function Peg() {
  return <svg className="km-peg" viewBox="0 0 60 66" aria-hidden="true"><path d="M30 64 Q6 34 12 16 Q30 -4 48 16 Q54 34 30 64 Z" fill="#16a34a" stroke="#fff3cf" strokeWidth="3.5" /><path d="M30 56 V18 M30 34 L20 26 M30 34 L40 26" stroke="#bbf7d0" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>;
}
