// Drawn scenes for TA Course 1 · Module 6 (the marubozu and a first practice
// plan). Every price and count is made-up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowRightBold, PiBookOpenTextFill, PiMoonFill, PiPlayFill, PiSunFill } from "react-icons/pi";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { Person, Seg, Stage, T } from "./taArt";
import { Act, Candle, GREEN, Hidden, INK, MUTED, Pop, RED } from "./taKit";
import { GAP, LOG, RISK, THREE, TUG } from "./taSceneData";

/** Ch1 steps 1 and 2: one side pulls all day and the candle grows beside them. */
export function TugDay({ s, done, save }) {
  const reduce = useReducedMotion();
  const buy = s.side !== "sell";
  const path = TUG[buy ? "buy" : "sell"];
  const on = !!done.on;
  const k = useTicker(path.length, 330, on ? 1 : 0, false);
  const seen = path.slice(0, on ? Math.max(1, k) : 1);
  const now = seen[seen.length - 1];
  const open = path[0];
  const over = on && k >= path.length;
  const shift = (open - now) * 5.5; // buyers (left) pull the knot left as the price rises
  const lo = Math.min(...path) - 0.4;
  const hi = Math.max(...path) + 0.4;
  const y = (p) => 178 - ((p - lo) / (hi - lo)) * 150;
  return (
    <div className="ta-lane">
      <Stage label={buy ? "Buyers pull the rope all day. The price opens at 72 rupees and closes at 75, almost at the day's high." : "Sellers pull the rope all day. The price opens at 79 rupees and closes at 75.7, almost at the day's low."}>
        <rect y="172" width="236" height="28" rx="6" fill="#e7d3b3" />
        <line x1="118" x2="118" y1="128" y2="172" stroke="#a16207" strokeWidth="2" strokeDasharray="4 4" />
        <T x={52} y={76} size={13} fill="#166534">Buyers</T>
        <T x={184} y={76} size={13} fill="#be123c">Sellers</T>
        <motion.g initial={false} animate={{ x: shift }} transition={reduce ? NONE : SOFT}>
          <line x1="22" x2="214" y1="137" y2="137" stroke="#a16207" strokeWidth="5" strokeLinecap="round" />
          <path d="M112,130 h12 v14 l-6,-5 l-6,5 z" fill="#d9480f" />
          {[42, 72].map((x) => <g key={x} transform={`rotate(-9 ${x} 184)`}><Person x={x} y={184} scale={0.92} shirt="#15803d" mood={on && buy ? "happy" : on ? "sad" : "flat"} armR={-62} armL={-62} /></g>)}
          {[164, 194].map((x) => <g key={x} transform={`rotate(9 ${x} 184)`}><Person x={x} y={184} scale={0.92} shirt="#be123c" mood={on && !buy ? "happy" : on ? "sad" : "flat"} armL={62} armR={62} /></g>)}
        </motion.g>
        <T x={118} y={30} size={15}>{over ? "3:30 pm" : on ? `${9 + Math.floor((15 + k * 25) / 60)}:${String((15 + k * 25) % 60).padStart(2, "0")}` : "9:15 am"}</T>
        <line x1="246" x2="246" y1="10" y2="190" stroke="#e2e8f0" strokeWidth="2" />
        <line x1="292" x2="292" y1={y(Math.max(...seen))} y2={y(Math.min(...seen))} stroke={now >= open ? GREEN : RED} strokeWidth="4" strokeLinecap="round" />
        <motion.rect x="272" width="40" rx="4" initial={false} animate={{ y: Math.min(y(open), y(now)), height: Math.max(3, Math.abs(y(open) - y(now))) }} fill={now >= open ? GREEN : RED} transition={reduce ? NONE : { duration: 0.25 }} />
        <T x={292} y={buy ? 197 : 14} size={11.5}>Open ₹{open}*</T>
        <T x={292} y={buy ? 14 : 197} size={11.5}>{over ? "Close" : "Now"} ₹{now}*</T>
      </Stage>
      {!over ? <Act icon={PiPlayFill} onClick={() => save({ on: true })} disabled={on}>Play the day</Act> : <Pop className={`ta-tag${buy ? "" : " is-red"}`}>{buy ? "Buyers pulled from start to finish. Almost no wick." : "Sellers pulled from start to finish. Almost no wick."}</Pop>}
    </div>
  );
}

const wickPct = (b) => Math.round(((b.h - b.l - Math.abs(b.c - b.o)) / (b.h - b.l)) * 100);
/** Ch1 step 3: which of three candles passes Arjun's 10% rule? */
export function WhichPasses({ revealed }) {
  const reduce = useReducedMotion();
  return (
    <div className="ta-lane">
      <Stage label={revealed ? `Wicks as a share of each candle: ${THREE.map(wickPct).join(", ")} percent. Only the middle one is under 10 percent.` : "Three green candles, A, B and C"}>
        {THREE.map((b, i) => {
          const pct = wickPct(b);
          const ok = pct <= 10;
          return (
            <g key={b.id}>
              <motion.g initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.15 }}>
                {revealed && <rect x={16 + i * 106} y="4" width="96" height="190" rx="12" fill={ok ? "#dcfce7" : "#fff"} stroke={ok ? GREEN : "#e2e8f0"} strokeWidth="3" />}
                <Candle {...b} x={64 + i * 106} w={38} lo={58.6} hi={66.4} top={14} bottom={156} hlWick={revealed} />
              </motion.g>
              <T x={64 + i * 106} y={176} size={15}>{b.id.toUpperCase()}</T>
              {revealed && <T x={64 + i * 106} y={190} size={11.5} fill={ok ? "#166534" : "#be123c"}>wicks {pct}%</T>}
            </g>
          );
        })}
      </Stage>
      <p className="ta-caption">{revealed ? "Only B stays under his 10% limit." : "His limit: both wicks together, at most 10% of the height."}</p>
    </div>
  );
}

const LATE = {
  early: { c: 74.9, t: "3:20 pm", rot: [100, 120], text: "Ten minutes left. It looks like a marubozu, but the day isn't over.", mood: "happy" },
  held: { c: 75, t: "3:30 pm", rot: [105, 180], text: "It held. The close is ₹75*, right near the high.", mood: "happy" },
  slip: { c: 73.9, t: "3:30 pm", rot: [105, 180], text: "Sellers came in late. Now there's a long upper wick, so it's not a marubozu.", mood: "wow" },
};
/** Ch2 step 1: at 3:20 the candle isn't finished. */
export function LateCheck({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || "early";
  const v = LATE[k];
  const y = (p) => 176 - (p - 71.6) * 42;
  return (
    <div className="ta-lane">
      <Stage label={`${v.t}: ${v.text}`}>
        <g transform="translate(66 70)">
          <circle r="50" fill="#fff" stroke={INK} strokeWidth="5" />
          {Array.from({ length: 12 }, (_, i) => <line key={i} y1="-43" y2="-37" stroke={MUTED} strokeWidth="3" transform={`rotate(${i * 30})`} />)}
          <motion.g initial={false} animate={{ rotate: v.rot[0] }} transition={reduce ? NONE : SPRING}><circle r="50" fill="transparent" /><line y1="0" y2="-24" stroke={INK} strokeWidth="6" strokeLinecap="round" /></motion.g>
          <motion.g initial={false} animate={{ rotate: v.rot[1] }} transition={reduce ? NONE : SPRING}><circle r="50" fill="transparent" /><line y1="0" y2="-36" stroke="#d9480f" strokeWidth="4" strokeLinecap="round" /></motion.g>
          <circle r="5" fill={INK} />
        </g>
        <T x={66} y={146} size={16}>{v.t}</T>
        <Person x={164} y={190} scale={1.15} mood={v.mood} armL={k === "slip" ? 130 : 0} armR={k === "slip" ? -130 : 0} />
        <line x1="270" x2="270" y1={y(75.1)} y2={y(71.9)} stroke={GREEN} strokeWidth="5" strokeLinecap="round" />
        <motion.rect x="246" width="48" rx="4" fill={GREEN} opacity={k === "early" ? 0.55 : 1} stroke={GREEN} strokeWidth="2" strokeDasharray={k === "early" ? "6 4" : "0"} initial={false} animate={{ y: y(v.c), height: y(72) - y(v.c) }} transition={reduce ? NONE : SPRING} />
        <T x={270} y={22} size={12}>High ₹75.1*</T>
        <T x={270} y={192} size={12}>Open ₹72*</T>
      </Stage>
      <p className="ta-caption" aria-live="polite">{v.text}</p>
      <Seg label="What the clock says" value={k} onChange={(x) => save({ k: x })} options={[["early", "3:20 pm"], ["held", "Close: it held"], ["slip", "Close: it slipped"]]} />
    </div>
  );
}

/** Ch3 step 2: risk per share × shares, poured into a jar with a limit line. */
export function RiskJar({ done, save }) {
  const reduce = useReducedMotion();
  const n = done.n ?? 20;
  const loss = Math.round(n * RISK.perShare);
  const over = loss > RISK.limit;
  const top = (v) => 184 - (Math.min(v, 310) / 310) * 150;
  return (
    <div className="ta-lane">
      <Stage label={`${n} shares times 3.1 rupees is ${loss} rupees if the stop-loss is hit. His limit is 200 rupees.`}>
        <Person x={48} y={192} scale={1.25} mood={over ? "wow" : "happy"} armL={over ? 130 : 0} armR={over ? -130 : 0} />
        <path d="M112,30 h92 v146 q0,12 -12,12 h-68 q-12,0 -12,-12 z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="4" />
        <motion.rect x="116" width="84" rx="6" fill={over ? RED : "#f59e0b"} initial={false} animate={{ y: top(loss), height: 184 - top(loss) }} transition={reduce ? NONE : SPRING} />
        <line x1="104" x2="214" y1={top(RISK.limit)} y2={top(RISK.limit)} stroke={INK} strokeWidth="3" strokeDasharray="7 4" />
        <T x={218} y={top(RISK.limit) + 4} anchor="start" size={12}>His limit ₹200*</T>
        <T x={278} y={122} size={12.5} fill="#64748b">{n} shares × ₹3.1*</T>
        <T x={278} y={154} size={28} fill={over ? "#be123c" : "#166534"}>₹{loss}*</T>
        <T x={278} y={173} size={12.5}>if the stop is hit</T>
      </Stage>
      <label className="ta-range"><span>Shares: {n}</span><input type="range" min="10" max="100" step="5" value={n} onChange={(e) => save({ n: Number(e.target.value) })} /></label>
    </div>
  );
}

const BOOK = [
  ["Your friend lends you a book.", "Borrow it"],
  ["You have the book. You still have to give one back.", "Sell it for ₹300*"],
  ["You have ₹300*, and you owe a book.", null],
];
/** Ch3 step 3: selling first, told with a borrowed book. */
export function BorrowBook({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || 0;
  const end = done.end;
  const at = end ? 62 : [62, 168, 282][k];
  const text = end === "down" ? "The shop now sells it for ₹260*. You buy it back, return it and keep ₹40*." : end === "up" ? "The shop now wants ₹360*. You still owe a book, so you lose ₹60*." : BOOK[k][0];
  return (
    <div className="ta-lane">
      <Stage label={text}>
        <rect y="182" width="340" height="18" fill="#e7d3b3" />
        <g><rect x="238" y="74" width="92" height="108" rx="6" fill="#fde68a" stroke="#b45309" strokeWidth="3" /><rect x="232" y="62" width="104" height="22" rx="5" fill="#b45309" /><T x={284} y={78} size={13} fill="#fff">BOOK SHOP</T></g>
        <motion.g key={end || "o"} initial={reduce ? false : { scale: 0.7 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
          <rect x="254" y="96" width="60" height="26" rx="6" fill="#fff" stroke={end === "up" ? RED : end === "down" ? GREEN : "#b45309"} strokeWidth="2.5" />
          <T x={284} y={114} size={14}>₹{end === "up" ? 360 : end === "down" ? 260 : 300}*</T>
        </motion.g>
        <Person x={48} y={190} scale={1.15} shirt="#c2410c" mood={end ? "happy" : "flat"} bun />
        <Person x={158} y={190} scale={1.15} mood={end === "up" ? "sad" : end === "down" ? "happy" : "flat"} />
        <T x={48} y={88} size={12.5}>Friend</T>
        <T x={158} y={88} size={12.5}>You</T>
        <motion.g initial={false} animate={{ x: at, y: k === 2 && !end ? 148 : 142 }} transition={reduce ? NONE : SPRING}>
          <rect x="6" y="-10" width="26" height="34" rx="3" fill="#7c3aed" stroke="#4c1d95" strokeWidth="2" /><line x1="12" x2="12" y1="-10" y2="24" stroke="#c4b5fd" strokeWidth="2.5" />
        </motion.g>
        {end && <motion.g initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.3 }}><rect x="112" y="28" width="92" height="34" rx="17" fill={end === "up" ? RED : GREEN} /><T x={158} y={51} size={18} fill="#fff">{end === "up" ? "−₹60*" : "+₹40*"}</T></motion.g>}
      </Stage>
      <p className="ta-caption" aria-live="polite">{text}</p>
      {k < 2 ? <Act icon={k ? PiArrowRightBold : PiBookOpenTextFill} onClick={() => save({ k: k + 1 })}>{BOOK[k][1]}</Act> : <Seg label="What the price does next" value={end} onChange={(v) => save({ end: v })} options={[["down", "Its price falls"], ["up", "Its price rises"]]} />}
    </div>
  );
}

/** Ch3 step 4: the price jumps over the stop-loss while the market sleeps. */
export function GapSlip({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const y = (p) => 176 - (p - 68.6) * 22;
  return (
    <div className="ta-lane">
      <Stage sky={on ? undefined : "night"} label={on ? "The next morning the price opens at 69.5 rupees, below the stop-loss at 71.9" : "In the evening the price is 73.2 rupees, above the stop-loss at 71.9"}>
        <line x1="16" x2="324" y1={y(GAP.entry)} y2={y(GAP.entry)} stroke={INK} strokeWidth="2" strokeDasharray="3 4" />
        <T x={20} y={y(GAP.entry) - 6} anchor="start" size={12.5}>Bought at ₹75*</T>
        <line x1="16" x2="324" y1={y(GAP.stop)} y2={y(GAP.stop)} stroke={RED} strokeWidth="3" strokeDasharray="8 5" />
        <T x={20} y={y(GAP.stop) + 16} anchor="start" size={12.5} fill="#be123c">Stop-loss ₹71.9*</T>
        <polyline points={`40,${y(75)} 70,${y(74.2)} 96,${y(74.6)} 124,${y(73.4)} 150,${y(73.2)}`} fill="none" stroke="#1d4ed8" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx="150" cy={y(73.2)} r="6" fill="#1d4ed8" />
        <line x1="190" x2="190" y1="10" y2="192" stroke="#cbd5e1" strokeWidth="2" />
        <T x={150} y={194} size={12}>Evening</T>
        <T x={240} y={194} size={12}>Morning</T>
        {on && (
          <g>
            <motion.path d={`M150,${y(73.2)} Q214,${y(73.6)} 240,${y(69.5)}`} fill="none" stroke={RED} strokeWidth="3" strokeDasharray="4 5" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} />
            <motion.circle r="8" fill={RED} initial={reduce ? false : { cx: 150, cy: y(73.2) }} animate={{ cx: 240, cy: y(69.5) }} transition={reduce ? NONE : SPRING} />
            <T x={254} y={y(69.5) + 5} anchor="start" size={13.5} fill="#be123c">₹69.5*</T>
          </g>
        )}
      </Stage>
      {!on ? <Act icon={PiMoonFill} onClick={() => save({ on: true })}>Go to the next morning</Act> : <div className="ta-two"><span className="ta-chip">Planned loss: ₹3.1*</span><span className="ta-chip is-red"><PiSunFill aria-hidden="true" /> Actual loss: ₹5.5*</span></div>}
    </div>
  );
}

/** Ch4 step 1: how tall is the candle, as a share of the price? */
export function SizeGauge({ done, save }) {
  const reduce = useReducedMotion();
  const v = done.v ?? 4;
  const zone = v < 1 ? 0 : v <= 10 ? 1 : 2;
  const Z = [["Too small", "The day barely moved.", "#64748b"], ["Within his limits", "Big enough to study, and the stop isn't too far.", "#166534"], ["Too big", "The stop-loss is very far away.", "#be123c"]][zone];
  const h = Math.max(4, v * 11.5);
  const deg = -90 + Math.min(14, v) * (180 / 14);
  return (
    <div className="ta-lane">
      <Stage label={`A candle ${v} percent tall. ${Z[0]}. ${Z[1]}`}>
        <motion.rect x="50" width="44" rx="4" fill={GREEN} initial={false} animate={{ y: 184 - h, height: h }} transition={reduce ? NONE : SPRING} />
        <motion.g initial={false} animate={{ y: 184 - h }} transition={reduce ? NONE : SPRING}><path d="M102,0 h12" stroke="#f59e0b" strokeWidth="3" /></motion.g>
        <path d="M102,184 h12" stroke="#f59e0b" strokeWidth="3" />
        <T x={72} y={14} size={12}>₹80* share</T>
        <g transform="translate(230 128)">
          {[[-90, -77.1, "#94a3b8"], [-77.1, 38.6, GREEN], [38.6, 90, RED]].map(([a, b, c]) => {
            const p = (d, r) => `${(Math.sin((d * Math.PI) / 180) * r).toFixed(1)},${(-Math.cos((d * Math.PI) / 180) * r).toFixed(1)}`;
            return <path key={a} d={`M${p(a, 78)} A78,78 0 0,1 ${p(b, 78)}`} fill="none" stroke={c} strokeWidth="16" />;
          })}
          <motion.g initial={false} animate={{ rotate: deg }} transition={reduce ? NONE : SPRING}><circle r="78" fill="transparent" /><line y1="0" y2="-62" stroke={INK} strokeWidth="5" strokeLinecap="round" /></motion.g>
          <circle r="8" fill={INK} />
          <T x={-74} y={18} size={11.5}>1%</T><T x={62} y={-76} size={11.5}>10%</T>
          <T x={0} y={34} size={22} fill={Z[2]}>{v}%</T>
          <T x={0} y={54} size={14} fill={Z[2]}>{Z[0]}</T>
        </g>
      </Stage>
      <p className="ta-caption" aria-live="polite">{Z[1]}</p>
      <label className="ta-range"><span>Candle height: {v}% of the price</span><input type="range" min="0.5" max="14" step="0.5" value={v} onChange={(e) => save({ v: Number(e.target.value) })} /></label>
    </div>
  );
}

/** Ch5 step 2: the same candle, three different distances afterwards. */
export function ThreeRoads({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const roads = [[[0, 6, 14, 9, 18, 13], "Up ₹1*, then flat", "#d97706"], [[0, 14, 30, 24, 48, 62], "Up ₹9*", GREEN], [[0, 5, -8, -20, -26, -40], "Down ₹4*", RED]];
  return (
    <div className="ta-lane">
      <Stage label={on ? "Three endings after the same candle: up a rupee, up nine rupees, down four rupees" : "A marubozu, and a signpost that points up but shows no distance"}>
        <rect y="186" width="340" height="14" fill="#bbf7d0" />
        <Candle o={3} c={8} h={8.1} l={2.9} x={104} w={26} lo={1} hi={10} top={40} bottom={180} />
        <Person x={40} y={192} scale={1.05} mood={on ? "wow" : "flat"} />
        <AnimatePresence>
          {!on && (
            <motion.g key="sign" exit={reduce ? undefined : { opacity: 0 }}>
              <rect x="224" y="66" width="8" height="122" fill="#7c3f00" />
              <path d="M172,46 h96 l18,18 l-18,18 h-96 z" fill="#d9480f" />
              <T x={224} y={69} size={15} fill="#fff">Up: ? rupees</T>
            </motion.g>
          )}
        </AnimatePresence>
        {on && roads.map(([pts, l, c], i) => (
          <g key={l}>
            <motion.path d={pts.map((p, j) => `${j ? "L" : "M"}${120 + j * 21},${94 - p}`).join(" ")} fill="none" stroke={c} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.9, delay: i * 0.6 }} />
            <T x={232} y={i === 0 ? 86 : i === 1 ? 38 : 140} anchor="start" size={12} fill={c}>{l}</T>
          </g>
        ))}
      </Stage>
      <Act icon={PiPlayFill} ghost={on} onClick={() => save({ on: !on })}>{on ? "Back to the signpost" : "See three endings"}</Act>
    </div>
  );
}

/** Ch5 step 3: twelve practice notes, stamped one by one. */
export function PracticeLog({ revealed, done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  const k = useTicker(12, 260, on ? 1 : 0, false);
  const up = LOG.slice(0, k).filter(Boolean).length;
  return (
    <div className="ta-lane">
      <Stage label="A notebook with 12 marubozus. A week later 7 were higher and 5 were lower.">
        <rect x="14" y="6" width="312" height="188" rx="10" fill="#fffbeb" stroke="#d6b27c" strokeWidth="3" />
        <line x1="170" x2="170" y1="8" y2="192" stroke="#e5cfa3" strokeWidth="3" />
        <T x={92} y={28} size={13}>Marubozu</T><T x={248} y={28} size={13}>One week later</T>
        {LOG.map((r, i) => {
          const x = 34 + (i % 4) * 38;
          const y = 42 + Math.floor(i / 4) * 50;
          return (
            <g key={i}>
              <rect x={x - 6} y={y} width="13" height="32" rx="2" fill={GREEN} />
              {on && i < k && (
                <motion.g initial={reduce ? false : { scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : SPRING}>
                  <circle cx={x + 156} cy={y + 16} r="14" fill={r ? "#dcfce7" : "#ffe4e6"} stroke={r ? GREEN : RED} strokeWidth="2.5" />
                  <path d={r ? `M${x + 150},${y + 20} l6,-9 l6,9` : `M${x + 150},${y + 12} l6,9 l6,-9`} fill="none" stroke={r ? GREEN : RED} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </motion.g>
              )}
            </g>
          );
        })}
      </Stage>
      <Hidden revealed={revealed} hint="How often did it work? Guess first">
        {!on ? <Act icon={PiPlayFill} onClick={() => save({ on: true })}>Turn the page</Act> : <div className="ta-two"><span className="ta-chip is-green">{up} higher*</span><span className="ta-chip is-red">{k - up} lower*</span></div>}
      </Hidden>
    </div>
  );
}
