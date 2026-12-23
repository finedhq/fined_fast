// Drawn scenes for TA Course 1 · Module 7 (spinning tops and doji).
// Every price and count is made-up*.
import { motion, useReducedMotion } from "motion/react";
import { PiCheckBold, PiPlayFill } from "react-icons/pi";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { Person, Seg, Stage, T } from "./taArt";
import { HOLD, KITE, SAME_DOOR } from "./taSceneData";
import { Act, BLUE, Candle, GREEN, INK, MUTED, Pop, RED } from "./taKit";

function Kite({ color, tail }) {
  return (
    <g>
      <path d="M0,-20 L15,0 L0,22 L-15,0 Z" fill={color} stroke="#fff" strokeWidth="2" />
      <path d="M0,-20 V22 M-15,0 H15" stroke="#fff" strokeWidth="1.5" />
      <path d="M0,22 q-7,8 0,15 q7,7 0,14" fill="none" stroke={tail} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** Ch1 step 1: two kites fight all day and end where they began. */
export function KiteFight({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const k = useTicker(KITE.length, 520, on ? 1 : 0, false);
  const seen = KITE.slice(0, on ? Math.max(1, k) : 1);
  const now = seen[seen.length - 1];
  const over = on && k >= KITE.length;
  const y = (p) => 100 - (p - 64) * 34;
  const up = now >= KITE[0];
  return (
    <div className="ta-lane">
      <Stage sky="night" label="Two kites pull each other up and down all day. The price opens at 64 rupees, touches 66.1 and 61.9, and closes at 64.3.">
        <path d="M0,176 h34 v-16 h40 v10 h36 v-20 h44 v14 h40 v12 h42 v24 h-236 z" fill="#c4a484" />
        <path d="M232,8 V192" stroke="#cbd5e1" strokeWidth="2" />
        <line x1="8" x2="228" y1={y(64)} y2={y(64)} stroke={MUTED} strokeWidth="2" strokeDasharray="5 5" />
        <motion.g initial={false} animate={{ y: y(now) }} transition={reduce ? NONE : SOFT}>
          <motion.g animate={reduce ? { rotate: -8 } : { rotate: [-12, 8, -12] }} transition={reduce ? NONE : { duration: 3, repeat: Infinity, ease: "easeInOut" }}><circle r="60" fill="transparent" /><g transform="translate(92 0)"><Kite color={GREEN} tail="#86efac" /></g></motion.g>
          <motion.g animate={reduce ? { rotate: 5 } : { rotate: [6, -5, 6] }} transition={reduce ? NONE : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }}><circle r="60" fill="transparent" /><g transform="translate(142 4)"><Kite color={RED} tail="#fda4af" /></g></motion.g>
        </motion.g>
        <T x={36} y={22} size={13} fill="#166534">Buyers</T>
        <T x={196} y={22} size={13} fill="#be123c">Sellers</T>
        <line x1="284" x2="284" y1={y(Math.max(...seen))} y2={y(Math.min(...seen))} stroke={up ? GREEN : RED} strokeWidth="4" strokeLinecap="round" />
        <motion.rect x="264" width="40" rx="3" initial={false} animate={{ y: Math.min(y(64), y(now)), height: Math.max(3, Math.abs(y(now) - y(64))) }} fill={up ? GREEN : RED} transition={reduce ? NONE : { duration: 0.35 }} />
        <T x={284} y={14} size={11.5}>{over ? "High ₹66.1*" : `Now ₹${now}*`}</T>
        {over && <T x={284} y={194} size={11.5}>Low ₹61.9*</T>}
      </Stage>
      {!over ? <Act icon={PiPlayFill} disabled={on} onClick={() => save({ on: true })}>Fly the kites</Act> : <Pop className="ta-tag">Opened at ₹64*, closed at ₹64.3*. All that pulling, and almost no progress.</Pop>}
    </div>
  );
}

const PARTS = {
  up: { name: "Upper wick", text: "Buyers pushed the price up here. They couldn't keep it there." },
  body: { name: "Small body", text: "The day ended close to where it began. Neither side made much progress." },
  low: { name: "Lower wick", text: "Sellers pushed the price down here. They couldn't keep it there either." },
};
/** Ch1 step 2: tap the three parts of a spinning top. */
export function TopParts({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || "body";
  const hl = { up: [14, 74], body: [80, 26], low: [112, 74] }[k];
  return (
    <div className="ta-lane">
      <Stage label={`${PARTS[k].name}. ${PARTS[k].text}`}>
        <motion.rect x="66" width="78" rx="12" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" initial={false} animate={{ y: hl[0], height: hl[1] }} transition={reduce ? NONE : SPRING} />
        <line x1="105" x2="105" y1="20" y2="180" stroke={GREEN} strokeWidth="6" strokeLinecap="round" />
        <rect x="78" y="84" width="54" height="18" rx="3" fill={GREEN} />
        <motion.g key={k} initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SOFT}>
          <path d={`M148,${hl[0] + hl[1] / 2} H188`} stroke="#f59e0b" strokeWidth="3" />
          <T x={194} y={hl[0] + hl[1] / 2 + 5} anchor="start" size={16}>{PARTS[k].name}</T>
        </motion.g>
      </Stage>
      <p className="ta-caption" aria-live="polite">{PARTS[k].text}</p>
      <Seg label="Part of the candle" value={k} onChange={(v) => save({ k: v })} options={[["up", "Upper wick"], ["body", "Body"], ["low", "Lower wick"]]} />
    </div>
  );
}

/** Ch1 step 3: a green one and a red one, side by side. */
export function TwoColours({ revealed }) {
  const reduce = useReducedMotion();
  return (
    <div className="ta-lane">
      <Stage label="A green spinning top closes at 64.3 rupees and a red one at 63.7. The gap between the closes is 0.6 rupees.">
        {[[90, 64.3], [250, 63.7]].map(([x, c], i) => (
          <motion.g key={x} initial={reduce ? false : { opacity: 0, rotate: i ? 12 : -12 }} animate={{ opacity: 1, rotate: 0 }} transition={reduce ? NONE : SPRING}>
            <Candle o={64} c={c} h={66.1} l={61.9} x={x} w={48} lo={61.5} hi={66.5} top={12} bottom={176} />
            <T x={x} y={194} size={13} fill={i ? "#be123c" : "#166534"}>Closed ₹{c}*</T>
          </motion.g>
        ))}
        {revealed && (
          <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
            <path d="M122,84 H218 M122,104 H218" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="5 4" />
            <T x={170} y={76} size={14}>₹0.6* apart</T>
          </motion.g>
        )}
      </Stage>
      <p className="ta-caption">Both opened at ₹64*, with the same high and low.</p>
    </div>
  );
}

const REST = {
  rest: { d: "M20,26 L150,112", at: [186, 122], mood: "flat", text: "The runner stops at a bench." },
  down: { d: "M20,26 L150,112 L216,118 L320,184", at: [306, 184], mood: "sad", text: "Just catching a breath. The runner carries on downhill." },
  up: { d: "M20,26 L150,112 L216,118 L320,50", at: [306, 60], mood: "happy", text: "Enough of downhill. The runner turns and climbs." },
};
/** Ch2 step 1: a runner stops at a bench on the way down. */
export function RestStop({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || "rest";
  const v = REST[k];
  return (
    <div className="ta-lane">
      <Stage label={v.text}>
        <path d="M20,34 L150,120 H216 L326,192" fill="none" stroke="#86efac" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" opacity={k === "up" ? 0.35 : 1} />
        <path d="M216,120 L326,56" fill="none" stroke="#86efac" strokeWidth="12" strokeLinecap="round" opacity={k === "down" ? 0.35 : 1} />
        <g stroke="#7c3f00" strokeWidth="5" strokeLinecap="round"><path d="M166,104 h36 M171,104 v12 M197,104 v12" /></g>
        <motion.g initial={false} animate={{ x: v.at[0], y: v.at[1] - (k === "rest" ? 8 : 2) }} transition={reduce ? NONE : SOFT}><Person scale={0.72} mood={v.mood} armL={k === "rest" ? 0 : 50} armR={k === "rest" ? 0 : -50} /></motion.g>
        <T x={62} y={118} size={13} fill="#64748b">weeks of falling</T>
        {k === "rest" && <T x={280} y={128} size={34} fill="#d97706">?</T>}
      </Stage>
      <p className="ta-caption" aria-live="polite">{v.text}</p>
      <Seg label="What happens next" value={k} onChange={(x) => save({ k: x })} options={[["rest", "The stop"], ["down", "Runs on"], ["up", "Turns back"]]} />
    </div>
  );
}

/** Ch3 step 2: fewer shares shrink the gain and the loss together. */
export function SmallerBet({ done, save }) {
  const reduce = useReducedMotion();
  const n = done.n ?? 100;
  const gain = n * HOLD.up;
  const loss = n * HOLD.down;
  const bar = (v) => (v / 400) * 78;
  return (
    <div className="ta-lane">
      <Stage label={`${n} shares: 4 rupees up gives ${gain} rupees, 3 rupees down costs ${loss} rupees`}>
        <line x1="150" x2="330" y1="100" y2="100" stroke={INK} strokeWidth="3" />
        <motion.rect x="166" width="52" rx="5" fill={GREEN} initial={false} animate={{ y: 100 - bar(gain), height: bar(gain) }} transition={reduce ? NONE : SPRING} />
        <motion.rect x="262" y="100" width="52" rx="5" fill={RED} initial={false} animate={{ height: bar(loss) }} transition={reduce ? NONE : SPRING} />
        <T x={192} y={120} size={14} fill="#166534">+₹{gain}*</T>
        <T x={288} y={90} size={14} fill="#be123c">−₹{loss}*</T>
        <T x={192} y={136} size={11.5}>if it rises ₹4*</T>
        <T x={288} y={74} size={11.5}>if it falls ₹3*</T>
        <Person x={70} y={192} scale={1.2} mood="flat" />
        {Array.from({ length: n / 10 }, (_, i) => (
          <motion.rect key={i} x={26 + (i % 5) * 19} y={12 + Math.floor(i / 5) * 24} width="16" height="20" rx="2" fill="#fff" stroke={BLUE} strokeWidth="2" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING} />
        ))}
        <T x={70} y={76} size={12.5}>{n} shares</T>
      </Stage>
      <label className="ta-range"><span>Shares: {n}</span><input type="range" min="10" max="100" step="10" value={n} onChange={(e) => save({ n: Number(e.target.value) })} /></label>
    </div>
  );
}

const WALK = [[60, 0], [104, 0.5], [150, 1], [196, 0.6], [214, 0], [150, -0.8], [96, -1], [60, 0]];
/** Ch4 step 1: out all day, back at the same door. */
export function SameDoor({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const xs = WALK.map((p) => p[0]);
  const ys = WALK.map((p) => 150 - p[1] * 26);
  const y = (p) => 100 - (p - SAME_DOOR.o) * 40;
  return (
    <div className="ta-lane">
      <Stage label={on ? "Arjun walks to the market and the park, and ends the day at the same door he left from" : "Arjun stands at his door in the morning"}>
        <path d="M60,150 C100,110 170,108 214,150 C190,186 110,196 60,150" fill="none" stroke="#e7d3b3" strokeWidth="16" />
        <g transform="translate(12 70)"><rect width="56" height="62" fill="#fdba74" /><path d="M-7,2 L28,-24 L63,2 Z" fill="#b45309" /><rect x="34" y="26" width="18" height="36" fill="#7c3f00" /><circle cx="47" cy="45" r="2" fill="#fde68a" /></g>
        <T x={138} y={96} size={12}>Market</T>
        <T x={150} y={198} size={12}>Park</T>
        <motion.g key={on ? "go" : "wait"} initial={reduce || !on ? false : { x: xs[0], y: ys[0] }} animate={on && !reduce ? { x: xs, y: ys } : { x: xs[0], y: ys[0] }} transition={reduce || !on ? NONE : { duration: 4, ease: "linear" }}><Person scale={0.6} mood={on ? "happy" : "flat"} armL={30} armR={-30} /></motion.g>
        <path d="M242,8 V192" stroke="#e2e8f0" strokeWidth="2" />
        <motion.line x1="290" x2="290" y1={y(SAME_DOOR.h)} y2={y(SAME_DOOR.l)} stroke={INK} strokeWidth="4" strokeLinecap="round" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={reduce ? NONE : { delay: on ? 2 : 0 }} />
        <rect x="268" y={y(SAME_DOOR.o) - 2} width="44" height="4" rx="2" fill={INK} />
        <T x={290} y={196} size={11.5}>Open ₹{SAME_DOOR.o}*</T>
        <motion.g initial={false} animate={{ opacity: on ? 1 : 0 }} transition={reduce ? NONE : { delay: on ? 4 : 0 }}><T x={290} y={14} size={11.5}>Close ₹{SAME_DOOR.c}*</T></motion.g>
      </Stage>
      {!on ? <Act icon={PiPlayFill} onClick={() => save({ on: true })}>Walk the day</Act> : <Pop className="ta-tag" delay={3.5}>He went far, and ended at the same door.</Pop>}
    </div>
  );
}

/** Ch4 step 2: thin the body until its name changes. Range fixed at ₹4*. */
export function ThinBody({ done, save }) {
  const reduce = useReducedMotion();
  const b = done.b ?? 2;
  const pct = Math.round((b / 4) * 100);
  const name = pct <= 10 ? "Doji" : pct <= 25 ? "Spinning top" : "Ordinary candle";
  const col = pct <= 10 ? "#7c3aed" : pct <= 25 ? "#d97706" : "#64748b";
  const h = Math.max(3, b * 40);
  return (
    <div className="ta-lane">
      <Stage label={`The body is ${pct} percent of the candle's height. By Arjun's limits this is: ${name}`}>
        <line x1="90" x2="90" y1="20" y2="180" stroke={GREEN} strokeWidth="5" strokeLinecap="round" />
        <motion.rect x="60" width="60" rx="4" fill={GREEN} initial={false} animate={{ y: 100 - h / 2, height: h }} transition={reduce ? NONE : SPRING} />
        <path d="M140,20 h12 M146,20 V180 M140,180 h12" stroke="#cbd5e1" strokeWidth="3" fill="none" />
        <T x={160} y={176} anchor="start" size={11.5} fill="#64748b">₹4* tall</T>
        <T x={246} y={82} size={36} fill={col}>{pct}%</T>
        <T x={246} y={102} size={12.5}>of the height is body</T>
        <motion.g key={name} initial={reduce ? false : { scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : SPRING}><rect x="184" y="116" width="124" height="32" rx="16" fill={col} /><T x={246} y={137} size={14} fill="#fff">{name}</T></motion.g>
      </Stage>
      <label className="ta-range"><span>Body: ₹{b.toFixed(1)}*</span><input type="range" min="0" max="3" step="0.1" value={b} onChange={(e) => save({ b: Number(e.target.value) })} /></label>
    </div>
  );
}

/** Ch5 step 1: the same candle on a busy day and on a sleepy one. */
export function BusyOrQuiet({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || "busy";
  const busy = k === "busy";
  const shirts = [BLUE, "#15803d", "#be123c", "#c2410c", "#7c3aed"];
  return (
    <div className="ta-lane">
      <Stage label={busy ? "A crowded market and a small candle body: 90 thousand shares changed hands" : "An almost empty market and the same candle: 6 thousand shares changed hands"}>
        <rect y="180" width="214" height="20" fill="#e7d3b3" />
        {[24, 84, 144].map((x, i) => <g key={x}><path d={`M${x},58 h50 l6,18 h-62 z`} fill={["#fca5a5", "#93c5fd", "#fcd34d"][i]} /><rect x={x + 2} y="76" width="46" height="34" fill="#fff" stroke="#d6b27c" strokeWidth="2" /></g>)}
        {Array.from({ length: 12 }, (_, i) => (
          <motion.g key={i} initial={false} animate={{ opacity: busy || i === 3 ? 1 : 0, y: busy || i === 3 ? 0 : 20 }} transition={reduce ? NONE : { ...SPRING, delay: busy ? i * 0.03 : 0 }}>
            <Person x={18 + (i % 6) * 34 + (i > 5 ? 12 : 0)} y={i > 5 ? 192 : 172} scale={0.68} shirt={shirts[i % 5]} mood={busy ? "wow" : "flat"} />
          </motion.g>
        ))}
        <path d="M224,8 V192" stroke="#e2e8f0" strokeWidth="2" />
        <Candle o={64} c={64.3} h={66.1} l={61.9} x={280} w={34} lo={61.5} hi={66.5} top={8} bottom={112} />
        <motion.rect x="263" width="34" rx="3" fill={BLUE} initial={false} animate={{ y: 172 - (busy ? 50 : 4), height: busy ? 50 : 4 }} transition={reduce ? NONE : SPRING} />
        <T x={280} y={190} size={12}>{busy ? "90,000*" : "6,000*"} shares</T>
      </Stage>
      <p className="ta-caption" aria-live="polite">{busy ? "A crowd argued all day and nobody won." : "Hardly anyone turned up. There wasn't much of a fight."}</p>
      <Seg label="How busy was the day" value={k} onChange={(v) => save({ k: v })} options={[["busy", "Busy day"], ["quiet", "Sleepy day"]]} />
    </div>
  );
}

const ROWS = [["Before it", "A 17-day fall"], ["Body", "Tiny next to the wicks"], ["Volume", "Same as usual"], ["What I know", "Nobody won that day"], ["What I don't", "Which way it goes next"]];
/** Ch5 step 3: Arjun's notebook card, filled in one line at a time. */
export function NoteCard({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || 0;
  return (
    <div className="ta-lane">
      <Stage label={`Arjun's note card with ${k} of 5 lines filled in`}>
        <rect x="100" y="6" width="232" height="188" rx="10" fill="#fffbeb" stroke="#d6b27c" strokeWidth="3" />
        <Person x={48} y={192} scale={1.15} mood={k > 4 ? "happy" : "flat"} armR={-70} />
        <Candle o={60.4} c={60.6} h={61.9} l={59} x={48} w={26} lo={58.8} hi={62.1} top={8} bottom={92} />
        {ROWS.map(([a, b], i) => (
          <g key={a}>
            <line x1="112" x2="320" y1={42 + i * 35} y2={42 + i * 35} stroke="#ecd9b0" strokeWidth="1.5" />
            <T x={114} y={34 + i * 35} anchor="start" size={11.5} fill="#92400e">{a}</T>
            {i < k && <motion.g initial={reduce ? false : { opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : SOFT}><T x={192} y={34 + i * 35} anchor="start" size={i === 1 ? 11 : 12}>{b}</T></motion.g>}
          </g>
        ))}
      </Stage>
      {k < 5 ? <Act icon={PiCheckBold} onClick={() => save({ k: k + 1 })}>Fill in the next line</Act> : <Pop className="ta-tag">The last line stays honest: he doesn't know.</Pop>}
    </div>
  );
}
