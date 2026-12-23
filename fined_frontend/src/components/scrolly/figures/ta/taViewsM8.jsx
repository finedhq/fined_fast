// Drawn scenes for TA Course 1 · Module 8 (hammer, hanging man, shooting
// star). Every price and count is made-up*.
import { motion, useReducedMotion } from "motion/react";
import { PiArrowsDownUpBold, PiCheckBold, PiPlayFill } from "react-icons/pi";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { Person, Seg, Stage, T } from "./taArt";
import { FAMILY_RECAP, LONG_WICK, UMBRELLA_DAY } from "./taSceneData";
import { Act, Candle, GREEN, INK, MUTED, Pop, RED } from "./taKit";

/** The umbrella itself: cloth on top, a long handle. Origin = top of the cloth. */
function Umbrella({ h = 100, color = "#d9480f" }) {
  return (
    <g>
      <path d={`M0,0 V${h - 6} q0,9 9,9 q8,0 8,-8`} fill="none" stroke="#7c3f00" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M-42,30 a42,34 0 0,1 84,0 q-10.5,-9 -21,0 q-10.5,-9 -21,0 q-10.5,-9 -21,0 q-10.5,-9 -21,0 z" fill={color} />
    </g>
  );
}

/** Ch1 step 1: sellers push the day down, buyers bring it all back. */
export function UmbrellaDay({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const P = UMBRELLA_DAY;
  const k = useTicker(P.length, 430, on ? 1 : 0, false);
  const seen = P.slice(0, on ? Math.max(1, k) : 1);
  const now = seen[seen.length - 1];
  const over = on && k >= P.length;
  const y = (p) => 24 + (61 - p) * 32;
  const pts = seen.map((p, i) => `${22 + i * 13},${y(p)}`).join(" ");
  return (
    <div className="ta-lane">
      <Stage label="The price opens at 60 rupees, falls to 56.4, and comes back to close at 60.9. The candle looks like an open umbrella.">
        <line x1="14" x2="196" y1={y(60)} y2={y(60)} stroke={MUTED} strokeWidth="1.5" strokeDasharray="4 4" />
        <T x={20} y={y(60) - 7} anchor="start" size={11.5} fill="#64748b">Open ₹60*</T>
        <polyline points={pts} fill="none" stroke="#1d4ed8" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={22 + (seen.length - 1) * 13} cy={y(now)} r="6" fill="#1d4ed8" />
        {seen.length > 6 && <T x={96} y={y(56.4) + 18} size={12} fill="#be123c">Low ₹56.4*</T>}
        <line x1="236" x2="236" y1={y(Math.max(...seen))} y2={y(Math.min(...seen))} stroke={now >= 60 ? GREEN : RED} strokeWidth="4" strokeLinecap="round" />
        <motion.rect x="220" width="32" rx="3" initial={false} animate={{ y: Math.min(y(60), y(now)), height: Math.max(3, Math.abs(y(now) - y(60))) }} fill={now >= 60 ? GREEN : RED} transition={reduce ? NONE : { duration: 0.25 }} />
        {over && (
          <motion.g initial={reduce ? false : { opacity: 0, x: 266, y: 24, scale: 0.6 }} animate={{ opacity: 1, x: 296, y: 24, scale: 1 }} transition={reduce ? NONE : SPRING}><Umbrella h={146} /></motion.g>
        )}
        <T x={236} y={16} size={11.5}>{over ? "Close ₹60.9*" : `Now ₹${now}*`}</T>
      </Stage>
      {!over ? <Act icon={PiPlayFill} disabled={on} onClick={() => save({ on: true })}>Play the day</Act> : <Pop className="ta-tag">Down ₹3.6*, and all the way back.</Pop>}
    </div>
  );
}

/** Ch1 step 2: how many bodies fit into the long wick? */
export function WickBlocks({ done, save }) {
  const reduce = useReducedMotion();
  const b = done.b ?? 1.2;
  const times = Math.floor((LONG_WICK / b) * 10 + 1e-6) / 10;
  const ok = times >= 2;
  const S = 25; // pixels per rupee
  const top = 18;
  const n = Math.floor(times + 1e-6);
  return (
    <div className="ta-lane">
      <Stage label={`The lower wick is ${times} times the body. ${ok ? "It passes" : "It doesn't pass"} the two-times rule.`}>
        <line x1="70" x2="70" y1={top} y2={top + (3 + LONG_WICK) * S} stroke="transparent" />
        <motion.rect x="50" width="40" rx="4" fill={GREEN} initial={false} animate={{ y: 96 - b * S, height: b * S }} transition={reduce ? NONE : SPRING} />
        <line x1="70" x2="70" y1="96" y2={96 + LONG_WICK * S} stroke={GREEN} strokeWidth="5" strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => (
          <motion.rect key={`${i}-${n}`} x="106" width="34" rx="3" fill={ok ? "#bbf7d0" : "#fecdd3"} stroke={ok ? GREEN : RED} strokeWidth="2" y={96 + i * b * S} height={b * S - 2} initial={reduce ? false : { opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: Math.min(i, 8) * 0.06 }} />
        ))}
        <T x={232} y={92} size={36} fill={ok ? "#166534" : "#be123c"}>{times}×</T>
        <T x={232} y={112} size={12.5}>wick compared with body</T>
        <T x={232} y={142} size={14} fill={ok ? "#166534" : "#be123c"}>{ok ? "Passes: at least 2×" : "Too short: under 2×"}</T>
      </Stage>
      <label className="ta-range"><span>Body: ₹{b.toFixed(1)}* (wick: ₹{LONG_WICK}*)</span><input type="range" min="0.4" max="3" step="0.1" value={b} onChange={(e) => save({ b: Number(e.target.value) })} /></label>
    </div>
  );
}

/** Ch3 step 1: the same umbrella in a valley and on a hill. */
export function HillUmbrella({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.at || "low";
  const low = k === "low";
  return (
    <div className="ta-lane">
      <Stage label={low ? "The umbrella candle in a valley, after a fall: traders call it a hammer" : "The same candle on a hilltop, after a climb: traders call it a hanging man"}>
        <path d="M0,60 C40,70 50,172 92,176 C150,180 190,104 256,100 C300,98 320,116 340,136 V200 H0 Z" fill="#dcfce7" stroke="#86efac" strokeWidth="3" />
        <motion.g initial={false} animate={{ x: low ? 92 : 256, y: low ? 90 : 14 }} transition={reduce ? NONE : SPRING}>
          <line y1="0" y2="80" stroke={GREEN} strokeWidth="5" strokeLinecap="round" />
          <rect x="-15" y="2" width="30" height="20" rx="3" fill={GREEN} />
        </motion.g>
        <motion.g key={k} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : SOFT}>
          <rect x={low ? 124 : 102} y={low ? 84 : 26} width="126" height="34" rx="17" fill={low ? "#166534" : "#be123c"} />
          <T x={low ? 187 : 165} y={low ? 106 : 48} size={16} fill="#fff">{low ? "Hammer" : "Hanging man"}</T>
        </motion.g>
      </Stage>
      <p className="ta-caption" aria-live="polite">{low ? "After a fall, traders wonder if buyers are back." : "After a climb, traders wonder if sellers are waking up."}</p>
      <Seg label="Where the candle appears" value={k} onChange={(v) => save({ at: v })} options={[["low", "After a fall"], ["high", "After a climb"]]} />
    </div>
  );
}

/** Ch4 step 1: turn the umbrella upside down. */
export function FlipStar({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const up = [[20, 112], [46, 78], [72, 34], [98, 60], [124, 96], [150, 118]];
  const dn = [[20, 78], [46, 118], [72, 158], [98, 134], [124, 96], [150, 72]];
  const pts = on ? up : dn;
  return (
    <div className="ta-lane">
      <Stage sky="night" label={on ? "Upside down: the day climbs, then falls back. The long wick is on top. This is a shooting star." : "Right way up: the day falls, then climbs back. The long wick is below."}>
        <T x={84} y={20} size={13}>{on ? "Up, then sold back down" : "Down, then bought back up"}</T>
        <motion.polyline key={on ? "u" : "d"} points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#1d4ed8" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.9 }} />
        <g transform="translate(224 100)">
          <motion.g initial={false} animate={{ rotate: on ? 180 : 0 }} transition={reduce ? NONE : SPRING}>
            <circle r="72" fill="transparent" />
            <line y1="-64" y2="64" stroke={on ? RED : GREEN} strokeWidth="6" strokeLinecap="round" />
            <rect x="-20" y="-62" width="40" height="30" rx="4" fill={on ? RED : GREEN} />
          </motion.g>
        </g>
        <T x={224} y={194} size={14} fill={on ? "#be123c" : "#166534"}>{on ? "Shooting star" : "Paper umbrella"}</T>
        {on && [[292, 36], [312, 84], [284, 130]].map(([x, y], i) => <motion.path key={x} d={`M${x},${y - 8} l2.4,5.6 l5.6,2.4 l-5.6,2.4 l-2.4,5.6 l-2.4,-5.6 l-5.6,-2.4 l5.6,-2.4 z`} fill="#f59e0b" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.2 + i * 0.15 }} />)}
      </Stage>
      <Act icon={PiArrowsDownUpBold} ghost={on} onClick={() => save({ on: !on })}>{on ? "Flip it back" : "Turn it upside down"}</Act>
    </div>
  );
}

const WHO = {
  own: { mood: "flat", title: "Already owns it", lines: ["Bought earlier, at ₹70*", "Might watch more closely", "Might move the stop-loss up"], text: "For an owner, it's a reason to check the plan. A gain on paper can shrink." },
  sell: { mood: "wow", title: "Wants to sell first", lines: ["Sells at ₹84*, buys back later", "Stop-loss above ₹88.6*", "Must close it the same day"], text: "In India's share market, it usually has to be bought back the same day. If the price jumps, the loss can be big." },
};
/** Ch4 step 3: what the star means for two different people. */
export function TwoPeople({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || "own";
  const w = WHO[k];
  return (
    <div className="ta-lane">
      <Stage label={`${w.title}: ${w.lines.join(". ")}`}>
        <Candle o={85} c={84} h={88.6} l={83.9} x={36} w={26} lo={83.4} hi={89} top={12} bottom={150} />
        <T x={36} y={172} size={11.5}>11 June*</T>
        <motion.g key={k} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SPRING}>
          <Person x={104} y={190} scale={1.35} mood={w.mood} shirt={k === "own" ? "#1d4ed8" : "#7c3aed"} bun={k !== "own"} />
          <rect x="146" y="26" width="188" height="142" rx="12" fill="#fff" stroke={k === "own" ? "#93c5fd" : "#c4b5fd"} strokeWidth="3" />
          <T x={240} y={52} size={14}>{w.title}</T>
          {w.lines.map((l, i) => <T key={l} x={158} y={82 + i * 28} anchor="start" size={11.5} weight={600}>{l}</T>)}
        </motion.g>
      </Stage>
      <p className="ta-caption" aria-live="polite">{w.text}</p>
      <Seg label="Who is looking" value={k} onChange={(v) => save({ k: v })} options={[["own", "Already owns it"], ["sell", "Wants to sell first"]]} />
    </div>
  );
}

const CHECKS = ["What came before it?", "Does the shape pass my limits?", "Did enough people trade?", "Did the colour agree?", "Where am I wrong? (stop-loss)", "What could I lose in all?"];
/** Ch5 step 2: the full checklist, ticked one question at a time. */
export function FullCheck({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || 0;
  return (
    <div className="ta-lane">
      <Stage label={`Arjun's checklist: ${k} of 6 questions ticked`}>
        <rect x="92" y="4" width="242" height="192" rx="10" fill="#fffbeb" stroke="#d6b27c" strokeWidth="3" />
        <Person x={44} y={192} scale={1.2} mood={k > 5 ? "happy" : "flat"} armR={-60} />
        {CHECKS.map((c, i) => (
          <g key={c}>
            <rect x="104" y={14 + i * 30} width="18" height="18" rx="4" fill={i < k ? GREEN : "#fff"} stroke={i < k ? GREEN : MUTED} strokeWidth="2" />
            {i < k && <motion.path d={`M${108},${23 + i * 30} l4,5 l7,-9`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.3 }} />}
            <T x={132} y={28 + i * 30} anchor="start" size={12.5} fill={i < k ? INK : "#64748b"}>{c}</T>
          </g>
        ))}
      </Stage>
      {k < 6 ? <Act icon={PiCheckBold} onClick={() => save({ k: k + 1 })}>Tick the next one</Act> : <Pop className="ta-tag">Six questions, and the last two are about losing.</Pop>}
    </div>
  );
}

/** Ch5 step 3: the one-candle family again, with what each one hints at. */
export function FamilyRecap({ done, save }) {
  const reduce = useReducedMotion();
  const i = done.i ?? 0;
  const f = FAMILY_RECAP[i];
  return (
    <div className="ta-lane">
      <div className="ta-family">
        {FAMILY_RECAP.map((c, j) => (
          <motion.button key={c.name} type="button" className={`ta-family-card${i === j ? " is-open" : ""}`} aria-pressed={i === j} whileTap={reduce ? undefined : { scale: 0.96 }} onClick={() => save({ i: j })}
            initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: j * 0.08 }}>
            <svg viewBox="0 0 60 90" aria-hidden="true"><Candle {...c.c} x={30} w={22} lo={1} hi={10} top={4} bottom={86} /></svg>
            <b>{c.name}</b>
          </motion.button>
        ))}
      </div>
      <Pop key={f.name} className="ta-tag">{f.text}</Pop>
    </div>
  );
}
