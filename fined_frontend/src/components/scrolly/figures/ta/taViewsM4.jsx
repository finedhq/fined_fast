// Drawn scenes for TA Course 1 · Module 4 (timeframes). Every candle and
// number comes from the made-up Kulhad* data (livechart/taSeries.js).
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiArrowsInLineHorizontalBold, PiArrowCounterClockwiseBold, PiPlayFill, PiMagnifyingGlassPlusBold, PiMagnifyingGlassMinusBold, PiArrowRightBold } from "react-icons/pi";
import { DAILY, KULHAD_DAY } from "../../../livechart/chartData";
import { AFTERNOON, DAY15, DAY30, flips, SEP12, SEP4, WEEKLY, MONTHLY } from "../../../livechart/taSeries";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { Num } from "../waArt";
import { Bubble, LineArt, MiniCandles, Person, PhoneArt, Seg, Stage, T } from "./taArt";
import { Act, BLUE, GREEN, Hidden, Pop, RED } from "./taKit";

const WEEKS5 = WEEKLY.slice(31, 36); // weeks of 4 Aug to 1 Sep

function PhoneScreen({ tf }) {
  return (
    <g>
      <T x={4} y={14} size={8.5} anchor="start" fill="#64748b">KULHAD*</T>
      <rect x="50" y="3" width="30" height="16" rx="8" fill={BLUE} />
      <T x={65} y={14.5} size={10} fill="#fff">{tf}</T>
      <MiniCandles key={tf} bars={tf === "15m" ? SEP4 : WEEKS5} x={5} y={26} w={74} h={78} stagger={tf === "15m" ? 0.03 : 0.12} />
    </g>
  );
}

/** Ch1 steps 1 and 2: two people, two phones, one share. Step 2 lets the
 *  reader change either phone's timeframe. */
export function TwoPhones({ s, done, save }) {
  const a = done.a || "15m";
  const b = done.b || "1W";
  const same = a === b;
  const flip = (k, v) => save({ [k]: v === "15m" ? "1W" : "15m" });
  const mood = (tf) => (tf === "15m" ? "happy" : "sad");
  return (
    <div className="ta-lane">
      <Stage h={196} label={`Arjun's phone is on ${a} and his cousin's phone is on ${b}. The 15-minute candles climb and the weekly candles fall.`}>
        <Person x={34} y={190} mood={mood(a)} armR={-58} />
        <Person x={306} y={190} mood={mood(b)} shirt="#c2410c" armL={58} />
        <PhoneArt x={66} y={48} glow={s.mode === "set"}><PhoneScreen tf={a} /></PhoneArt>
        <PhoneArt x={178} y={48} glow={s.mode === "set"}><PhoneScreen tf={b} /></PhoneArt>
        {s.mode !== "set" && <Bubble x={72} y={18} w={104} delay={0.9}>It's climbing!</Bubble>}
        {s.mode !== "set" && <Bubble x={268} y={18} w={104} delay={1.5}>It's falling!</Bubble>}
        {s.mode === "set" && <T x={170} y={24} size={14} fill={same ? "#166534" : "#334155"}>{same ? "Same timeframe, same picture" : "Same share, different timeframes"}</T>}
      </Stage>
      {s.mode === "set" ? (
        <div className="wf-act-row">
          <Act ghost onClick={() => flip("a", a)}>Arjun: {a}</Act>
          <Act ghost onClick={() => flip("b", b)}>Cousin: {b}</Act>
        </div>
      ) : <Pop delay={2} className="ta-caption">Kulhad Co.*, the afternoon of 4 September*.</Pop>}
    </div>
  );
}

const WEEK = DAILY.slice(173, 178); // Mon 1 Sep to Fri 5 Sep
const WK = { open: WEEK[0].open, high: Math.max(...WEEK.map((b) => b.high)), low: Math.min(...WEEK.map((b) => b.low)), close: WEEK[4].close };
/** Ch1 step 3: five daily candles slide together into one weekly candle. */
export function FoldWeek({ done, save }) {
  const reduce = useReducedMotion();
  const folded = !!done.folded;
  const lo = 73.4;
  const hi = 77.2;
  const y = (p) => 24 + (1 - (p - lo) / (hi - lo)) * 146;
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const from = [["Mon", "opens the week", WK.open], ["Tue", "sets the high", WK.high], ["Thu", "sets the low", WK.low], ["Fri", "closes the week", WK.close]];
  return (
    <div className="ta-lane">
      <Stage label="Five daily candles from 1 to 5 September folding into one weekly candle: open 75.8, high 76.9, low 73.7, close 74.9">
        {WEEK.map((b, i) => {
          const x = 40 + i * 65;
          const col = b.close >= b.open ? GREEN : RED;
          const t = y(Math.max(b.open, b.close));
          return (
            <motion.g key={b.time} initial={false} animate={{ x: folded ? 170 - x : 0, opacity: folded ? 0 : 1 }} transition={reduce ? NONE : { ...SOFT, delay: folded ? i * 0.12 : 0 }}>
              <line x1={x} x2={x} y1={y(b.high)} y2={y(b.low)} stroke={col} strokeWidth="3" strokeLinecap="round" />
              <rect x={x - 12} y={t} width="24" height={Math.max(2.5, y(Math.min(b.open, b.close)) - t)} rx="3" fill={col} />
              <T x={x} y={192}>{names[i]}</T>
            </motion.g>
          );
        })}
        {folded && (
          <motion.g initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: 0.8 }}>
            <line x1="170" x2="170" y1={y(WK.high)} y2={y(WK.low)} stroke={RED} strokeWidth="4" strokeLinecap="round" />
            <rect x="148" y={y(WK.open)} width="44" height={y(WK.close) - y(WK.open)} rx="4" fill={RED} />
            {from.map(([d, what, p], i) => {
              const left = i === 0 || i === 3;
              return (
                <motion.g key={d} initial={reduce ? false : { opacity: 0, x: left ? -14 : 14 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 1 + i * 0.35 }}>
                  <line x1={left ? 126 : 174} x2={left ? 146 : 214} y1={y(p)} y2={y(p)} stroke="#94a3b8" strokeDasharray="3 3" />
                  <T x={left ? 122 : 218} y={y(p) - 1} anchor={left ? "end" : "start"} size={12.5}>{d} {what}</T>
                  <T x={left ? 122 : 218} y={y(p) + 13} anchor={left ? "end" : "start"} size={12} fill="#64748b">₹{p}*</T>
                </motion.g>
              );
            })}
            <T x={170} y={192}>1 week</T>
          </motion.g>
        )}
      </Stage>
      <Act icon={folded ? PiArrowCounterClockwiseBold : PiArrowsInLineHorizontalBold} ghost={folded} onClick={() => save({ folded: !folded })}>{folded ? "Unfold it" : "Fold the week"}</Act>
    </div>
  );
}

const TRAYS = { "1M": ["Monthly", 12, 12], "1W": ["Weekly", 52, 13], "1D": ["Daily", 250, 25] };
/** Ch2 step 1: one year poured into a tray as monthly, weekly or daily candles. */
export function Tray({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.tray || "1M";
  const [name, n, cols] = TRAYS[k];
  const rows = Math.ceil(n / cols);
  const cw = 300 / cols;
  const ch = 138 / rows;
  return (
    <div className="ta-lane">
      <Stage label={`One year drawn as ${k === "1D" ? "about 250 daily" : `${n} ${name.toLowerCase()}`} candles`}>
        <rect x="12" y="44" width="316" height="150" rx="12" fill="#fff" stroke="#d6b46b" strokeWidth="4" />
        <T x={170} y={28} size={16}>1 year = {k === "1D" ? "about " : ""}{n} candles</T>
        <AnimatePresence mode="wait">
          <motion.g key={k} exit={reduce ? undefined : { opacity: 0 }}>
            {Array.from({ length: n }, (_, i) => {
              const x = 20 + (i % cols) * cw + cw / 2;
              const y = 50 + Math.floor(i / cols) * ch + ch / 2;
              const w = Math.min(14, cw * 0.55);
              const h = Math.min(52, ch * 0.55);
              const up = (i * 7919) % 11 > 4;
              return (
                <motion.g key={i} initial={reduce ? false : { opacity: 0, y: -26 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SOFT, delay: (i / n) * 1.2 }}>
                  <line x1={x} x2={x} y1={y - h * 0.8} y2={y + h * 0.8} stroke={up ? GREEN : RED} strokeWidth={Math.max(0.8, w / 8)} />
                  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 7} fill={up ? GREEN : RED} />
                </motion.g>
              );
            })}
          </motion.g>
        </AnimatePresence>
      </Stage>
      <Seg label="Candle size" value={k} onChange={(v) => save({ tray: v })} options={[["1M", "Monthly"], ["1W", "Weekly"], ["1D", "Daily"]]} />
    </div>
  );
}

const hhmm = (m) => `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
/** Ch2 step 2: the clock runs from 9:15 to 3:30 and drops a candle every 15 minutes. */
export function ClockDay({ revealed, done, save }) {
  const reduce = useReducedMotion();
  const run = revealed && done.run;
  const k = useTicker(25, 150, run ? 1 : 0, !!done.over);
  const min = 555 + (run ? k : 0) * 15;
  return (
    <div className="ta-lane">
      <Stage label="A clock running from 9:15 in the morning to 3:30 in the afternoon">
        <circle cx="70" cy="88" r="56" fill="#fff" stroke="#334155" strokeWidth="6" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="70" y1="38" x2="70" y2="45" stroke="#94a3b8" strokeWidth="3" transform={`rotate(${i * 30} 70 88)`} />)}
        <g transform="translate(70 88)">
          <motion.g initial={false} animate={{ rotate: min * 0.5 }} transition={reduce ? NONE : { duration: 0.14, ease: "linear" }}><circle r="50" fill="transparent" /><line y2="-26" stroke="#334155" strokeWidth="6" strokeLinecap="round" /></motion.g>
          <motion.g initial={false} animate={{ rotate: min * 6 }} transition={reduce ? NONE : { duration: 0.14, ease: "linear" }}><circle r="50" fill="transparent" /><line y2="-40" stroke={BLUE} strokeWidth="4" strokeLinecap="round" /></motion.g>
          <circle r="5" fill="#334155" />
        </g>
        <T x={70} y={176} size={17}>{hhmm(min)} {min < 720 ? "am" : "pm"}</T>
        <T x={236} y={26} size={12.5} fill="#64748b">9:15 am to 3:30 pm = 375 minutes</T>
        {run ? <MiniCandles bars={DAY15.slice(0, Math.max(1, k))} max={25} x={146} y={44} w={186} h={96} lo={63.9} hi={70.5} stagger={0} /> : <T x={236} y={100} size={34} fill="#94a3b8">?</T>}
        {run && <T x={236} y={174} size={17}>{k} candles</T>}
      </Stage>
      <Hidden revealed={revealed} hint="How many 15-minute candles? Guess first">
        {!run ? <Act icon={PiPlayFill} onClick={() => save({ run: true })}>Run the day</Act> : <p className="ta-caption">375 minutes ÷ 15 = 25 candles.</p>}
      </Hidden>
    </div>
  );
}

/** Ch2 step 4: a year of five-minute candles fills the wall behind Arjun. */
export function Wall({ done, save }) {
  const reduce = useReducedMotion();
  const on = !!done.on;
  return (
    <div className="ta-lane">
      <Stage label="A wall covered in thousands of tiny candles behind a small figure of Arjun">
        <defs>
          <pattern id="ta-wall" width="18" height="20" patternUnits="userSpaceOnUse">
            <path d="M3,2v12M9,6v12M15,3v11" stroke="#94a3b8" strokeWidth=".6" />
            <rect x="2" y="4" width="2.2" height="7" fill={GREEN} /><rect x="8" y="8" width="2.2" height="7" fill={RED} /><rect x="14" y="5" width="2.2" height="6" fill={GREEN} />
          </pattern>
        </defs>
        <rect x="6" y="6" width="328" height="170" rx="8" fill="#fff" stroke="#e2e8f0" />
        <motion.rect x="6" y="6" height="170" fill="url(#ta-wall)" initial={false} animate={{ width: on ? 328 : 4 }} transition={reduce ? NONE : { duration: 2.4, ease: "easeInOut" }} />
        <rect y="176" width="340" height="24" fill="#e7d3b3" />
        <Person x={60} y={196} scale={0.8} mood={on ? "wow" : "flat"} armL={on ? 130 : 0} armR={on ? -130 : 0} />
      </Stage>
      {!on ? <Act icon={PiPlayFill} onClick={() => save({ on: true })}>Draw a year in 5-minute candles</Act> : <p className="ta-big"><b><Num value={on ? 18750 : 0} format={(v) => Math.round(v).toLocaleString("en-IN")} /></b> 75 candles a day × about 250 days</p>}
    </div>
  );
}

const CLOSE = AFTERNOON.map((b) => b.close);
const TURNS = flips(CLOSE);
/** Ch3 step 1: Arjun's face follows every five-minute candle. */
export function Mood({ done, save }) {
  const on = !!done.on;
  const n = AFTERNOON.length;
  const k = useTicker(n, 260, on ? 1 : 0, false);
  const b = AFTERNOON[Math.max(0, Math.min(k, n) - 1)];
  const mood = !on ? "flat" : k >= n ? "flat" : b.close > b.open ? "happy" : b.close < b.open ? "sad" : "flat";
  const m = 13 * 60 + Math.min(k, n) * 5;
  return (
    <div className="ta-lane">
      <Stage label="Arjun watches 24 five-minute candles between 1 pm and 3 pm. His face changes with each one, but the price ends almost where it began.">
        <Person x={48} y={188} scale={1.35} mood={mood} />
        <Bubble key={mood} x={62} y={24} w={90}>{!on ? "Watching…" : k >= n ? "That's it?" : mood === "happy" ? "Up!" : mood === "sad" ? "Oh no!" : "Hmm."}</Bubble>
        <rect x="108" y="30" width="224" height="140" rx="10" fill="#fff" stroke="#e2e8f0" />
        <MiniCandles bars={AFTERNOON.slice(0, on ? Math.max(1, k) : 1)} max={n} x={116} y={42} w={208} h={114} lo={69.6} hi={70.5} stagger={0} />
        <T x={220} y={190}>{hhmm(m)} pm</T>
      </Stage>
      {!on ? <Act icon={PiPlayFill} onClick={() => save({ on: true })}>Watch from 1 pm to 3 pm</Act> : k >= n ? <Pop className="ta-tag">The price changed direction {TURNS} times and rose just ₹0.2*.</Pop> : <p className="ta-caption">₹{b.close.toFixed(1)}*</p>}
    </div>
  );
}

const JOINED = { 5: KULHAD_DAY, 15: DAY15, 30: DAY30 };
/** Ch3 step 2: a radio dial. A longer candle turns the crackle down. */
export function Dial({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || 5;
  const values = [KULHAD_DAY[0].open, ...JOINED[k].map((b) => b.close)];
  const n = flips(JOINED[k].map((b) => b.close));
  return (
    <div className="ta-lane">
      <Stage label={`A radio dial set to ${k}-minute candles. The line changes direction ${n} times during the day.`}>
        <rect x="8" y="22" width="324" height="164" rx="18" fill="#7c3f00" />
        <line x1="290" x2="316" y1="22" y2="2" stroke="#7c3f00" strokeWidth="5" strokeLinecap="round" />
        <rect x="20" y="36" width="214" height="136" rx="10" fill="#fffdf5" />
        <LineArt key={k} values={values} x={28} y={46} w={198} h={96} color={k === 5 ? RED : k === 15 ? "#d97706" : GREEN} width={2.6} />
        <T x={127} y={163} size={12.5}>Changes direction {n} times</T>
        <g transform="translate(284 84)">
          <circle r="34" fill="#fff4e6" stroke="#d6b46b" strokeWidth="5" />
          <motion.g initial={false} animate={{ rotate: k === 5 ? -70 : k === 15 ? 0 : 70 }} transition={reduce ? NONE : SPRING}><circle r="30" fill="transparent" /><line y1="-8" y2="-25" stroke="#7c3f00" strokeWidth="6" strokeLinecap="round" /></motion.g>
          <T x={0} y={60} fill="#fff4e6" size={14}>{k} min</T>
        </g>
      </Stage>
      <Seg label="Minutes in each candle" value={k} onChange={(v) => save({ k: v })} options={[[5, "5 min"], [15, "15 min"], [30, "30 min"]]} />
    </div>
  );
}

const HOLDERS = {
  day: { who: "In and out the same day", hold: "Hours", tf: "5 to 15-minute candles", bars: DAY15, shirt: "#be123c", mood: "wow" },
  swing: { who: "Holds for a few weeks", hold: "Weeks", tf: "Daily candles", bars: DAILY.slice(150, 175), shirt: BLUE, mood: "flat" },
  long: { who: "Holds for years", hold: "Years", tf: "Weekly or monthly candles", bars: MONTHLY.slice(0, 10), shirt: "#166534", mood: "happy" },
};
/** Ch3 step 3: how long you hold, and the candles people often pair with it. */
export function Holders({ done, save }) {
  const k = done.who || "day";
  const p = HOLDERS[k];
  const reduce = useReducedMotion();
  return (
    <div className="ta-lane">
      <Stage label={`${p.who}: often looks at ${p.tf.toLowerCase()}`}>
        <rect y="180" width="340" height="20" fill="#e7d3b3" />
        <AnimatePresence mode="wait">
          <motion.g key={k} initial={reduce ? false : { opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: 30 }} transition={reduce ? NONE : SPRING}>
            <Person x={52} y={194} scale={1.4} mood={p.mood} shirt={p.shirt} armR={-50} />
            <Bubble x={70} y={24} w={112}>Holds for {p.hold.toLowerCase()}</Bubble>
            <rect x="140" y="34" width="192" height="132" rx="12" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
            <MiniCandles bars={p.bars} x={148} y={44} w={176} h={94} stagger={0.03} />
            <T x={236} y={157} size={12.5} fill="#1e3a8a">{p.tf}</T>
          </motion.g>
        </AnimatePresence>
      </Stage>
      <Seg label="How long they hold" value={k} onChange={(v) => save({ who: v })} options={[["day", "Hours"], ["swing", "Weeks"], ["long", "Years"]]} />
    </div>
  );
}

const ZOOMS = [
  { name: "The city", tf: "Weekly", text: "Weekly candles show the overall direction.", scale: 1 },
  { name: "The area", tf: "Daily", text: "Daily candles show the last few weeks.", scale: 2.3 },
  { name: "The lane", tf: "15-minute", text: "15-minute candles show today, turn by turn.", scale: 5.2 },
];
/** Ch3 step 4: a map from city to lane, one zoom at a time. */
export function MapZoom({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.z || 0;
  const z = ZOOMS[k];
  const px = 196;
  const py = 104;
  const blocks = [];
  for (let i = 0; i < 17; i += 1) for (let j = 0; j < 10; j += 1) blocks.push([i * 20 + 3, j * 20 + 3, (i * 7 + j * 5) % 9]);
  return (
    <div className="ta-lane">
      <div className="ta-panel is-map">
        <svg viewBox="0 0 340 200" role="img" aria-label={`A map zoomed to ${z.name.toLowerCase()}, like ${z.tf.toLowerCase()} candles`}>
          <defs><clipPath id="ta-map"><rect width="340" height="200" rx="12" /></clipPath></defs>
          <g clipPath="url(#ta-map)">
            <rect width="340" height="200" fill="#f1f5f9" />
            <motion.g initial={false} animate={{ x: 170 - px * z.scale, y: 104 - py * z.scale, scale: z.scale }} style={{ originX: "0px", originY: "0px", transformBox: "view-box" }} transition={reduce ? NONE : SOFT}>
              {blocks.map(([x, y, c]) => <rect key={`${x}-${y}`} x={x} y={y} width="14" height="14" rx="1.5" fill={c === 0 ? "#bbf7d0" : c < 3 ? "#fde2c0" : "#e2e8f0"} />)}
              <path d="M-10,60 C90,40 150,150 350,120" fill="none" stroke="#7dd3fc" strokeWidth="9" />
              <path d="M0,99 H340 M179,0 V200" stroke="#fbbf24" strokeWidth="3.4" />
              <g transform="translate(184 104)"><rect width="13" height="8" rx="1" fill="#d9480f" /><rect y="2.6" width="13" height="1.4" fill="#fff4e6" /><rect x="2" y="4.6" width="4" height="3.4" fill="#7c3f00" /></g>
            </motion.g>
            <g transform="translate(170 100)"><path d="M0,0 C-14,-16 -11,-32 0,-32 C11,-32 14,-16 0,0 z" fill={RED} stroke="#fff" strokeWidth="2" /><circle cy="-20" r="4.5" fill="#fff" /></g>
            <rect x="10" y="10" width="150" height="28" rx="14" fill="#0f172a" />
            <T x={85} y={28.5} fill="#fff">{z.name} · {z.tf}</T>
          </g>
        </svg>
      </div>
      <p className="ta-caption">{z.text}</p>
      <div className="wf-act-row">
        <Act ghost icon={PiMagnifyingGlassMinusBold} disabled={k === 0} onClick={() => save({ z: k - 1 })}>Zoom out</Act>
        <Act icon={PiMagnifyingGlassPlusBold} disabled={k === 2} onClick={() => save({ z: k + 1 })}>Zoom in</Act>
      </div>
    </div>
  );
}

// 12 September*, seen four ways. "up" / "down" is first close against last.
const SHOP = [
  { tf: "Weekly", bars: WEEKLY.slice(32, 37) },
  { tf: "Daily", bars: DAILY.slice(163, 183) },
  { tf: "15-minute", bars: SEP12.slice(3) },
].map((x) => ({ ...x, up: x.bars.at(-1).close > x.bars[0].open }));
/** Ch4 step 3: Arjun keeps flipping until a chart agrees with him. */
export function Shopping({ done, save }) {
  const k = done.k || 0;
  const c = SHOP[k];
  const reduce = useReducedMotion();
  return (
    <div className="ta-lane">
      <Stage label={`Arjun looks at the ${c.tf.toLowerCase()} chart. It is ${c.up ? "rising, so he stops looking" : "falling, so he wants another one"}.`}>
        <Person x={50} y={192} scale={1.35} mood={c.up ? "happy" : "sad"} armR={-60} />
        <Bubble key={k} x={78} y={26} w={136}>{c.up ? "This one's right!" : "Not this one."}</Bubble>
        <AnimatePresence mode="wait">
          <motion.g key={k} initial={reduce ? false : { opacity: 0, x: 60, rotate: 5 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={reduce ? undefined : { opacity: 0, x: -30, y: 50, rotate: -14 }} transition={reduce ? NONE : SPRING}>
            <rect x="142" y="50" width="188" height="130" rx="10" fill="#fff" stroke={c.up ? GREEN : "#cbd5e1"} strokeWidth="3" />
            <MiniCandles bars={c.bars} x={150} y={60} w={172} h={88} stagger={0.02} />
            <T x={236} y={170}>{c.tf}: {c.up ? "rising" : "falling"}</T>
          </motion.g>
        </AnimatePresence>
      </Stage>
      {k < 2 ? <Act icon={PiArrowRightBold} onClick={() => save({ k: k + 1 })}>Try another timeframe</Act> : <Pop className="ta-tag is-warn">He picked the chart that agreed with him and ignored the other two.</Pop>}
    </div>
  );
}

// The climb from 15 July to 21 August*, then the turn.
const CLIMB = DAILY.slice(139, 167);
const SEES = {
  "1D": { name: "Daily", red: CLIMB.filter((b) => b.close < b.open).length, when: "22 Aug*", bars: DAILY.slice(139, 169), tilt: -9 },
  "1M": { name: "Monthly", red: 0, when: "30 Sep*", bars: MONTHLY.slice(6, 9), tilt: 9 },
};
/** Ch4 step 4: a seesaw. Short candles warn early and often; long ones are calm and late. */
export function Seesaw({ done, save }) {
  const reduce = useReducedMotion();
  const k = done.k || "1D";
  const v = SEES[k];
  return (
    <div className="ta-lane">
      <Stage label={`${v.name} candles: ${v.red} red candles during the climb, and the first red candle after the peak finished on ${v.when.replace("*", "")}`}>
        <rect x="86" y="8" width="168" height="84" rx="10" fill="#fff" stroke="#e2e8f0" strokeWidth="2" />
        <MiniCandles key={k} bars={v.bars} x={92} y={14} w={156} h={72} stagger={0.02} />
        <path d="M170,132 L148,186 H192 Z" fill="#94a3b8" />
        <g transform="translate(170 132)">
          <motion.g initial={false} animate={{ rotate: v.tilt }} transition={reduce ? NONE : SPRING}>
            <circle r="150" fill="transparent" />
            <rect x="-140" y="-5" width="280" height="10" rx="5" fill="#7c3f00" />
            <rect x="-136" y="-35" width="92" height="30" rx="8" fill="#fde68a" /><T x={-90} y={-15}>Early</T>
            <rect x="44" y="-35" width="92" height="30" rx="8" fill="#bfdbfe" /><T x={90} y={-15}>Calm</T>
          </motion.g>
        </g>
      </Stage>
      <div className="ta-two">
        <span className="ta-chip">{v.red} red candle{v.red === 1 ? "" : "s"} on the way up</span>
        <span className="ta-chip">First red after the peak: {v.when}</span>
      </div>
      <Seg label="Timeframe" value={k} onChange={(x) => save({ k: x })} options={[["1D", "Daily"], ["1M", "Monthly"]]} />
    </div>
  );
}
