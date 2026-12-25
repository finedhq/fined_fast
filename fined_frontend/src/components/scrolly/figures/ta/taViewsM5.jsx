// Drawn scenes for TA Course 1 · Module 5 (trends and the candle rulebook).
// Every price and count is made-up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCardsFill, PiCloudRainFill, PiEraserFill, PiExamFill, PiPlayFill, PiSunFill, PiProhibitBold, PiCloudFill, PiArrowRightBold } from "react-icons/pi";
import { COIN_LINE } from "../../../livechart/taSeries";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { ShopArt } from "../waArt";
import { LineArt, Person, Seg, Stage, T } from "./taArt";
import { Act, BLUE, Candle, GREEN, Hidden, MUTED, Pop, RED } from "./taKit";
import { pointsFor, wiggle } from "./taMath";

const WALKS = {
  up: { pts: [[24, 176], [92, 124], [130, 148], [204, 84], [242, 108], [316, 44]], text: "Uptrend: each peak is higher, and so is each dip.", color: GREEN, mood: "happy" },
  down: { pts: [[24, 56], [92, 106], [130, 84], [204, 144], [242, 122], [316, 178]], text: "Downtrend: each peak is lower, and so is each dip.", color: RED, mood: "sad" },
  side: { pts: [[24, 126], [82, 88], [140, 132], [198, 88], [256, 132], [316, 92]], text: "Sideways: the peaks and dips stay near the same levels.", color: "#d97706", mood: "flat" },
};
/** Ch1 step 1: Arjun walks the path a trend makes. */
export function TrendWalk({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.dir || "up";
  const w = WALKS[k];
  const d = w.pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <div className="ta-lane">
      <Stage label={w.text}>
        <motion.path key={`f${k}`} d={`${d} L316,200 L24,200 Z`} fill={w.color} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 0.12 }} />
        <motion.path key={k} d={d} fill="none" stroke={w.color} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 2.4, ease: "linear" }} />
        {w.pts.slice(1, 5).map(([x, y], i) => (
          <motion.g key={`${k}${x}`} initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 + i * 0.5 }}>
            <circle cx={x} cy={y} r="6" fill="#fff" stroke={w.color} strokeWidth="3" />
            <T x={x} y={i % 2 ? y + 21 : y - 13} size={12}>{i % 2 ? "dip" : "peak"}</T>
          </motion.g>
        ))}
        <motion.g key={`p${k}`} initial={reduce ? false : { x: w.pts[0][0], y: w.pts[0][1] }} animate={{ x: w.pts.map((p) => p[0]), y: w.pts.map((p) => p[1] - 3) }} transition={reduce ? NONE : { duration: 2.4, ease: "linear" }}>
          <Person scale={0.55} mood={w.mood} armL={20} armR={-20} />
        </motion.g>
      </Stage>
      <p className="ta-caption" aria-live="polite">{w.text}</p>
      <Seg label="Direction" value={k} onChange={(v) => save({ dir: v })} options={[["up", "Up"], ["down", "Down"], ["side", "Sideways"]]} />
    </div>
  );
}

const CAUSES = [["rain", "It's raining", 4, PiCloudRainFill], ["exam", "Exams just ended", 3, PiExamFill], ["shut", "The next stall is shut", 5, PiProhibitBold]];
/** Ch2 step 1: a stall has a busy day for several reasons at once. */
export function StallDay({ done, save }) {
  const reduce = useReducedMotion();
  const on = done.on || {};
  const n = 3 + CAUSES.reduce((s, [k, , add]) => s + (on[k] ? add : 0), 0);
  const shirts = [BLUE, "#c2410c", "#166534", "#7c3aed", "#be123c"];
  return (
    <div className="ta-lane">
      <Stage label={`A chai stall with ${n} customers`}>
        <rect y="184" width="340" height="16" fill="#e7d3b3" />
        <g transform="translate(8 60) scale(.64)"><ShopArt /></g>
        {on.rain && Array.from({ length: 26 }, (_, i) => (
          <motion.line key={i} x1={(i * 53) % 340} x2={((i * 53) % 340) - 4} y1="0" y2="11" stroke="#60a5fa" strokeWidth="2" initial={{ y: 0 }} animate={reduce ? { y: (i * 37) % 160 } : { y: [0, 186] }} transition={reduce ? NONE : { duration: 0.9, repeat: Infinity, delay: (i % 9) / 9, ease: "linear" }} />
        ))}
        <AnimatePresence>
          {Array.from({ length: n }, (_, i) => (
            <motion.g key={i} initial={reduce ? false : { x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={reduce ? undefined : { x: 60, opacity: 0 }} transition={reduce ? NONE : SPRING}>
              <Person x={156 + (i % 8) * 23} y={i < 8 ? 192 : 176} scale={0.55} shirt={shirts[i % 5]} mood="happy" />
            </motion.g>
          )).reverse()}
        </AnimatePresence>
        <T x={244} y={34} size={17}>{n} people in line</T>
      </Stage>
      <div className="wf-act-row" role="group" aria-label="What's going on today">
        {CAUSES.map(([k, l, , Icon]) => <button key={k} type="button" className={`wf-act is-ghost${on[k] ? " is-on" : ""}`} aria-pressed={!!on[k]} onClick={() => save({ on: { ...on, [k]: !on[k] } })}><Icon aria-hidden="true" /> {l}</button>)}
      </div>
    </div>
  );
}

const BEFORE = [96, 92, 94, 87, 89, 82, 84, 77, 74];
/** Ch2 step 2: three things to look at around one candle. */
export function AroundCandle({ done, save }) {
  const reduce = useReducedMotion();
  const on = done.on || {};
  const vols = [22, 18, 25, 20, 16, 24, 19, 21];
  const show = (k) => (reduce ? { opacity: on[k] ? 1 : 0 } : { opacity: on[k] ? 1 : 0, y: on[k] ? 0 : 10 });
  return (
    <div className="ta-lane">
      <Stage label="One green candle, with what came before it, how big it is and how busy the day was">
        <motion.g initial={false} animate={show("before")} transition={reduce ? NONE : SOFT}>
          {on.before && <LineArt values={BEFORE} x={16} y={16} w={196} h={104} color={RED} width={4} />}
          <T x={62} y={118} size={12.5} fill={RED}>It was falling</T>
        </motion.g>
        <line x1="236" x2="236" y1="50" y2="142" stroke={GREEN} strokeWidth="4" strokeLinecap="round" />
        <rect x="220" y="62" width="32" height="70" rx="4" fill={GREEN} />
        <motion.g initial={false} animate={show("size")} transition={reduce ? NONE : SOFT}>
          <path d="M270,50 h10 M275,50 V142 M270,142 h10" stroke="#f59e0b" strokeWidth="3" fill="none" />
          <T x={284} y={92} anchor="start" size={11}>Bigger</T><T x={284} y={106} anchor="start" size={11}>than usual</T>
        </motion.g>
        <motion.g initial={false} animate={show("vol")} transition={reduce ? NONE : SOFT}>
          {vols.map((v, i) => <rect key={i} x={20 + i * 24} y={194 - v} width="16" height={v} rx="2" fill="#cbd5e1" />)}
          <rect x="226" y="150" width="20" height="44" rx="2" fill={BLUE} />
          <T x={256} y={178} anchor="start" size={12.5}>Busier day</T>
        </motion.g>
      </Stage>
      <div className="wf-act-row" role="group" aria-label="What to look at">
        {[["before", "What came before"], ["size", "How big it is"], ["vol", "How busy it was"]].map(([k, l]) => <button key={k} type="button" className={`wf-act is-ghost${on[k] ? " is-on" : ""}`} aria-pressed={!!on[k]} onClick={() => save({ on: { ...on, [k]: !on[k] } })}>{l}</button>)}
      </div>
    </div>
  );
}

/** Ch2 step 3: the same candle on a hilltop and in a valley. */
export function TwoPlaces({ revealed, done, save }) {
  const reduce = useReducedMotion();
  const k = done.at || "low";
  const at = k === "low" ? [96, 118] : [262, 26];
  return (
    <div className="ta-lane">
      <Stage label={k === "low" ? "The candle sits in a valley, after a long fall" : "The same candle sits on a hilltop, after a long climb"}>
        <path d="M0,40 C40,60 60,150 100,164 C150,176 200,80 262,76 C300,74 320,96 340,120 V200 H0 Z" fill="#dcfce7" stroke="#86efac" strokeWidth="3" />
        <motion.g initial={false} animate={{ x: at[0], y: at[1] }} transition={reduce ? NONE : SPRING}>
          <line y1="-4" y2="46" stroke={GREEN} strokeWidth="4" strokeLinecap="round" />
          <rect x="-11" y="2" width="22" height="38" rx="3" fill={GREEN} />
        </motion.g>
        <T x={100} y={190}>after a fall</T>
        <T x={262} y={112}>after a climb</T>
      </Stage>
      <Hidden revealed={revealed} hint="Same candle, same meaning? Guess first">
        <p className="ta-caption" aria-live="polite">{k === "low" ? "In the valley: buyers had a strong day after weeks of falling." : "On the hill: buyers had one more strong day, at a much higher price."}</p>
      </Hidden>
      <Seg label="Where the candle appears" value={k} onChange={(v) => save({ at: v })} options={[["low", "Valley"], ["high", "Hilltop"]]} />
    </div>
  );
}

const RUNS = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0]; // 6 rose, 4 fell (made-up*)
/** Ch2 step 4: the same setup ten times. Six rise and four fall. */
export function TenRuns({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const k = useTicker(10, 420, on ? 1 : 0, false);
  const up = RUNS.slice(0, k).filter(Boolean).length;
  return (
    <div className="ta-lane">
      <Stage label="Ten made-up charts with the same setup. Six rise afterwards and four fall.">
        {RUNS.map((r, i) => {
          const x = 8 + (i % 5) * 66;
          const y = 10 + Math.floor(i / 5) * 94;
          const fall = pointsFor([10, 8, 8.6, 6, 4], 26, 36, 2, 0, 12).map(([a, b]) => `${a + x + 4},${b + y + 24}`).join(" ");
          const tail = wiggle(6, 11 + i * 17, 0, 1.6, r ? 1.4 : -1.1);
          return (
            <g key={i}>
              <rect x={x} y={y} width="60" height="86" rx="8" fill="#fff" stroke={i < k ? (r ? GREEN : RED) : "#e2e8f0"} strokeWidth="2" />
              <polyline points={fall} fill="none" stroke={MUTED} strokeWidth="2" />
              <rect x={x + 27} y={y + 40} width="7" height="13" fill={GREEN} />
              {i < k && <motion.path d={`M${x + 34},${y + 42} ${tail.map((v, j) => `L${x + 37 + j * 4},${(y + 42 - v * 4.4).toFixed(1)}`).join(" ")}`} fill="none" stroke={r ? GREEN : RED} strokeWidth="2.6" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.35 }} />}
            </g>
          );
        })}
      </Stage>
      {!on ? <Act icon={PiPlayFill} onClick={() => save({ on: true })}>Play all ten</Act> : <div className="ta-two"><span className="ta-chip is-green">{up} rose*</span><span className="ta-chip is-red">{k - up} fell*</span></div>}
    </div>
  );
}

const ONE = [[4, 30, 2, 32, 1], [15, 19, 4, 32, 1], [26, 30, 2, 31, 1], [4, 8, 3, 32, 0]];
const TWO = [[[8, 16, 5, 20, 0], [4, 26, 2, 29, 1]], [[6, 24, 3, 28, 1], [10, 16, 8, 19, 0]], [[8, 26, 5, 29, 0], [22, 26, 19, 30, 1], [6, 22, 3, 25, 1]], [[5, 20, 3, 23, 1], [8, 22, 5, 26, 0]]];
function Shape({ bars, x, y }) {
  return bars.map(([a, b, h, l, up], i) => {
    const cx = x + (i - (bars.length - 1) / 2) * 13;
    const col = up ? GREEN : RED;
    return <g key={i}><line x1={cx} x2={cx} y1={y + h} y2={y + l} stroke={col} strokeWidth="2" /><rect x={cx - 4.5} y={y + a} width="9" height={b - a} rx="1.5" fill={col} /></g>;
  });
}
/** Ch3 step 1: a mixed deck sorts itself into one-candle and many-candle patterns. */
export function DeckSort({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const cards = ONE.map((b) => [[b], 0]).flatMap((c, i) => [c, [TWO[i], 1]]);
  const seen = [0, 0];
  return (
    <div className="ta-lane">
      <Stage label={on ? "The cards are sorted: four one-candle patterns on the left, four patterns with two or more candles on the right" : "A mixed deck of pattern cards"}>
        {on && <T x={85} y={24} size={14}>One candle</T>}
        {on && <T x={255} y={24} size={14}>Two or more</T>}
        {cards.map(([bars, pile], i) => {
          const n = seen[pile]++;
          const to = on ? [14 + pile * 170 + (n % 2) * 74, 36 + Math.floor(n / 2) * 80] : [138 + (i - 4) * 5, 60 + (i % 3) * 5];
          return (
            <motion.g key={i} initial={false} animate={{ x: to[0], y: to[1], rotate: on ? 0 : (i - 4) * 7 }} transition={reduce ? NONE : { ...SPRING, delay: on ? i * 0.12 : 0 }}>
              <rect width="66" height="70" rx="8" fill="#fff" stroke={on ? (pile ? "#93c5fd" : "#fcd34d") : "#cbd5e1"} strokeWidth="2.5" />
              <Shape bars={bars} x={33} y={17} />
            </motion.g>
          );
        })}
      </Stage>
      <Act icon={PiCardsFill} ghost={on} onClick={() => save({ on: !on })}>{on ? "Shuffle them" : "Sort the cards"}</Act>
    </div>
  );
}

const FAMILY = [
  { name: "Marubozu", m: 6, c: { o: 2, h: 9, l: 2, c: 9 } },
  { name: "Spinning top", m: 7, c: { o: 5, h: 9.5, l: 1.5, c: 6.4 } },
  { name: "Doji", m: 7, c: { o: 5.5, h: 9.5, l: 1.5, c: 5.6 } },
  { name: "Hammer", m: 8, c: { o: 7.6, h: 9.3, l: 1.5, c: 9.2 } },
  { name: "Shooting star", m: 8, c: { o: 3.2, h: 9.5, l: 1.6, c: 1.8 } },
];
/** Ch3 step 2: the one-candle family, face up one at a time. */
export function Family({ done, save }) {
  const reduce = useReducedMotion();
  const open = done.open || {};
  return (
    <div className="ta-lane">
      <div className="ta-family">
        {FAMILY.map((f, i) => (
          <motion.button key={f.name} type="button" className={`ta-family-card${open[i] ? " is-open" : ""}`} aria-label={open[i] ? `${f.name}, Module ${f.m}` : `Card ${i + 1}: tap for its name`} whileTap={reduce ? undefined : { scale: 0.96 }} onClick={() => save({ open: { ...open, [i]: true } })}
            initial={reduce ? false : { opacity: 0, y: 24, rotate: (i - 2) * 6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.1 }}>
            <svg viewBox="0 0 60 90" aria-hidden="true"><Candle {...f.c} x={30} w={22} lo={1} hi={10} top={4} bottom={86} /></svg>
            {open[i] ? <Pop><b>{f.name}</b><small>Module {f.m}</small></Pop> : <span className="ta-family-q">?</span>}
          </motion.button>
        ))}
      </div>
      <p className="ta-caption">{Object.keys(open).length < 5 ? "Tap each card to see its name." : "You don't need to remember these yet."}</p>
    </div>
  );
}

const SKY = [["Monday", true], ["Tuesday", true], ["Wednesday", false], ["Thursday", true], ["Friday", false]];
/** Ch3 step 3: dark clouds every morning, rain on some days. */
export function Clouds({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || 0;
  const cur = k ? SKY[k - 1] : null;
  const rain = SKY.slice(0, k).filter((d) => d[1]).length;
  return (
    <div className="ta-lane">
      <Stage sky="night" label={cur ? `${cur[0]}: dark clouds, and ${cur[1] ? "it rained" : "it stayed dry"}` : "Dark clouds in the morning. Arjun carries an umbrella."}>
        <rect y="180" width="340" height="20" fill="#bbf7d0" />
        {[60, 160, 262].map((x, i) => (
          <motion.g key={x} animate={reduce ? { x: 0 } : { x: [0, 8, 0] }} transition={reduce ? NONE : { duration: 5 + i, repeat: Infinity }}>
            <path d={`M${x - 34},48 a16,16 0 0,1 12,-27 a22,22 0 0,1 40,-4 a17,17 0 0,1 14,31 z`} fill="#64748b" />
          </motion.g>
        ))}
        {cur?.[1] && Array.from({ length: 30 }, (_, i) => <motion.line key={`${k}${i}`} x1={(i * 47) % 340} x2={((i * 47) % 340) - 4} y1="0" y2="12" stroke="#3b82f6" strokeWidth="2" initial={{ y: 50 }} animate={reduce ? { y: 60 + ((i * 31) % 110) } : { y: [50, 178] }} transition={reduce ? NONE : { duration: 0.8, repeat: Infinity, delay: (i % 8) / 8, ease: "linear" }} />)}
        {cur && !cur[1] && <motion.circle cx="300" cy="76" r="17" fill="#fbbf24" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING} />}
        <Person x={150} y={192} scale={1.1} mood={!cur ? "flat" : cur[1] ? "happy" : "wow"} armR={-120} />
        <g transform="translate(183 118)"><path d="M0,0 V48" stroke="#7c3f00" strokeWidth="3" /><path d="M-36,2 a36,30 0 0,1 72,0 q-9,-8 -18,0 q-9,-8 -18,0 q-9,-8 -18,0 q-9,-8 -18,0 z" fill="#d9480f" /></g>
        <T x={62} y={120} size={15}>{cur ? cur[0] : "Morning"}</T>
      </Stage>
      <div className="ta-two"><span className="ta-chip"><PiCloudFill aria-hidden="true" /> Cloudy: {k}</span><span className="ta-chip is-blue"><PiCloudRainFill aria-hidden="true" /> Rained: {rain}</span><span className="ta-chip"><PiSunFill aria-hidden="true" /> Stayed dry: {k - rain}</span></div>
      {k < 5 ? <Act icon={PiArrowRightBold} onClick={() => save({ k: k + 1 })}>{k ? "Next day" : "See the day"}</Act> : <Pop className="ta-tag">Cloudy five times, wet three times. A hint, never a promise.</Pop>}
    </div>
  );
}

/** Ch4 step 1: a gate that waits for the day's colour to agree. */
export function Gate({ done, save }) {
  const reduce = useReducedMotion();
  const pick = done.pick;
  const ok = pick === "g";
  return (
    <div className="ta-lane">
      <Stage label={!pick ? "Arjun's plan needs a rising day. The gate is shut." : ok ? "The day closed green. The gate opens and the plan can start." : "The day closed red. The gate stays shut and he waits."}>
        <rect y="180" width="340" height="20" fill="#e7d3b3" />
        <motion.g initial={false} animate={{ x: ok ? 128 : 0 }} transition={reduce ? NONE : { ...SOFT, delay: ok ? 0.5 : 0 }}><Person x={64} y={192} scale={1.25} mood={ok ? "happy" : "flat"} /></motion.g>
        <rect x="132" y="70" width="12" height="112" rx="3" fill="#7c3f00" />
        <g transform="translate(144 104)"><motion.g initial={false} animate={{ rotate: ok ? -78 : 0 }} transition={reduce ? NONE : SPRING}><circle r="96" fill="transparent" /><rect y="-6" width="94" height="12" rx="4" fill={ok ? GREEN : RED} /><rect x="20" y="-6" width="14" height="12" fill="#fff" /><rect x="54" y="-6" width="14" height="12" fill="#fff" /></motion.g></g>
        <AnimatePresence mode="wait">
          {pick && <motion.g key={pick} initial={reduce ? false : { opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : SPRING}><Candle o={ok ? 3 : 8} c={ok ? 8 : 3} h={9} l={2} x={296} w={34} lo={1} hi={10} top={50} bottom={172} /></motion.g>}
        </AnimatePresence>
      </Stage>
      <p className="ta-caption" aria-live="polite">{!pick ? "His practice plan hopes for a rise. How did the day close?" : ok ? "Green day: the colour agrees with the plan." : "Red day: he waits. No agreement, no plan."}</p>
      <div className="wf-act-row"><Act ghost onClick={() => save({ pick: "r" })}>It closed red</Act><Act ghost onClick={() => save({ pick: "g" })}>It closed green</Act></div>
    </div>
  );
}

/** Ch4 step 2: how much wick is close enough? Drag it and measure. */
export function Caliper({ done, save }) {
  const reduce = useReducedMotion();
  const wick = done.wick ?? 0.2; // rupees of upper wick on a ₹60* → ₹64* candle
  const pct = Math.round((wick / (4 + wick)) * 100);
  const ok = pct <= 10;
  const y = (p) => 176 - (p - 60) * 26;
  return (
    <div className="ta-lane">
      <Stage label={`A candle from 60 to 64 rupees with an upper wick of ${wick.toFixed(1)} rupees, ${pct} percent of its height`}>
        <motion.line x1="120" x2="120" y1={y(64)} initial={false} animate={{ y2: y(64 + wick) }} transition={reduce ? NONE : SPRING} stroke={GREEN} strokeWidth="6" strokeLinecap="round" />
        <rect x="92" y={y(64)} width="56" height={y(60) - y(64)} rx="5" fill={GREEN} />
        <T x={82} y={y(60) + 2} anchor="end" size={12.5}>Open ₹60*</T>
        <T x={82} y={y(64) + 12} anchor="end" size={12.5}>Close ₹64*</T>
        <motion.path initial={false} animate={{ d: `M156,${y(64)} H188 M156,${y(64 + wick)} H188 M180,${y(64)} V${y(64 + wick)}` }} transition={reduce ? NONE : SPRING} stroke="#f59e0b" strokeWidth="4" fill="none" />
        <T x={262} y={78} size={34} fill={ok ? "#166534" : "#be123c"}>{pct}%</T>
        <T x={262} y={98} size={12.5}>of the candle is wick</T>
        <T x={262} y={132} size={14} fill={ok ? "#166534" : "#be123c"}>{ok ? "Within his limit" : "Over his limit"}</T>
        <T x={262} y={150} size={12.5} fill="#64748b">His limit: 10%</T>
      </Stage>
      <label className="ta-range"><span>Upper wick: ₹{wick.toFixed(1)}*</span><input type="range" min="0" max="2" step="0.1" value={wick} onChange={(e) => save({ wick: Number(e.target.value) })} /></label>
    </div>
  );
}

const MESSY = [50, 53, 51, 48, 50, 54, 52, 49, 47, 50, 55, 59, 56, 53, 51, 54, 58, 55, 52, 50, 53, 57, 62, 66, 63, 60, 58, 61];
const HITS = [8, 14, 19]; // each just before a rise
const MISSES = [1, 5, 11, 16, 23];
/** Ch5 step 2: a reel circles three wins. The failed ones were rubbed out. */
export function Erased({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const pts = pointsFor(MESSY, 316, 130, 10);
  return (
    <div className="ta-lane">
      <Stage label={on ? "Eight circles: the pattern worked three times and failed five times" : "A reel shows a chart with three circled wins"}>
        <rect x="6" y="4" width="328" height="190" rx="14" fill="#0f172a" />
        <rect x="12" y="34" width="316" height="136" rx="6" fill="#fff" />
        <T x={24} y={25} anchor="start" fill="#fff" size={13}>“This pattern works!”</T>
        <g transform="translate(12 36)">
          <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#475569" strokeWidth="2.4" strokeLinejoin="round" />
          {HITS.map((i, k) => pts[i] && <motion.circle key={i} cx={pts[i][0]} cy={pts[i][1]} r="12" fill="none" stroke={GREEN} strokeWidth="3.5" initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 + k * 0.2 }} />)}
          {on && MISSES.map((i, k) => <motion.g key={i} initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: k * 0.25 }}><circle cx={pts[i][0]} cy={pts[i][1]} r="12" fill="rgba(225,29,72,.12)" stroke={RED} strokeWidth="3.5" strokeDasharray="5 3" /></motion.g>)}
        </g>
        <T x={170} y={187} fill="#fff" size={12.5}>{on ? "3 worked, 5 didn't*" : "3 out of 3?"}</T>
      </Stage>
      {!on ? <Act icon={PiEraserFill} onClick={() => save({ on: true })}>Bring back what was rubbed out</Act> : <Pop className="ta-tag is-warn">Same pattern, eight times. The reel showed you three.</Pop>}
    </div>
  );
}

/** Ch5 step 3: ninety coin tosses draw something that looks like a trend. */
export function CoinTrend({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const n = COIN_LINE.length;
  const k = useTicker(n, 45, on ? 1 : 0, false);
  const over = on && k >= n;
  const heads = COIN_LINE.map((v, i) => v > (i ? COIN_LINE[i - 1] : 57));
  const [ring, setRing] = useState(false);
  const pts = pointsFor(COIN_LINE, 250, 150, 8);
  return (
    <div className="ta-lane">
      <Stage label="A coin is tossed 90 times. Heads moves the line up, tails moves it down. The last stretch looks like an uptrend.">
        <rect x="80" y="10" width="252" height="180" rx="10" fill="#fff" stroke="#e2e8f0" />
        <g transform="translate(40 80)">
          <motion.g key={k} initial={reduce ? false : { scaleY: 0.2 }} animate={{ scaleY: 1 }} transition={reduce ? NONE : { duration: 0.04 }}>
            <circle r="26" fill="#fbbf24" stroke="#b45309" strokeWidth="4" />
            <T x={0} y={6} size={18} fill="#92400e">{!on ? "?" : heads[Math.min(k, n) - 1] ?? true ? "H" : "T"}</T>
          </motion.g>
        </g>
        <T x={40} y={134} size={13}>Toss {on ? Math.min(k, n) : 0}</T>
        <g transform="translate(81 24)">
          {over && ring && <motion.rect x={pts[56][0] - 6} y={pts[89][1] - 8} width={pts[89][0] - pts[56][0] + 10} height={pts[57][1] - pts[89][1] + 18} rx="8" fill="rgba(22,163,74,.12)" stroke={GREEN} strokeWidth="2.5" strokeDasharray="6 4" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} />}
          <LineArt values={COIN_LINE} w={250} h={150} upto={on ? Math.max(1, k) : 1} lo={Math.min(...COIN_LINE)} hi={Math.max(...COIN_LINE)} />
        </g>
        {over && ring && <T x={206} y={182} size={12.5} fill="#166534">An uptrend? It's all coin tosses.</T>}
      </Stage>
      {!on ? <Act icon={PiPlayFill} onClick={() => save({ on: true })}>Toss it 90 times</Act> : over && !ring ? <Act ghost onClick={() => setRing(true)}>Show the “trend”</Act> : <p className="ta-caption">Heads: up ₹0.6*. Tails: down ₹0.6*.</p>}
    </div>
  );
}
