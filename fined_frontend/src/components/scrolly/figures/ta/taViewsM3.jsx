// Drawn scenes for TA Course 1 · Module 3, on the made-up Nov 2024* month
// (KULHAD_M3). Every price is made-up*.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiHammerFill, PiPlayFill, PiCardsFill, PiPaletteBold, PiMinusBold, PiPlusBold } from "react-icons/pi";
import { KULHAD_M3, M3_CANDLES } from "../../../livechart/chartData";
import { NONE, SOFT, SPRING, useTicker } from "../waMotion";
import { Act, BLUE, Candle, GREEN, Hidden, MUTED, Pop, RED, Spark } from "./taKit";

const day = (i) => KULHAD_M3[i];
const label = (i) => `${Number(day(i).time.slice(8))} Nov*`;
const N12 = M3_CANDLES.longGreen;
const N19 = M3_CANDLES.longRed;
const N22 = M3_CANDLES.small;
const N07 = M3_CANDLES.upperShadow;
const N27 = M3_CANDLES.lowerShadow;

/** Ch1 steps 1–2: 80 numbers; then only the closes, which become a line. */
export function Table({ s, done, save }) {
  const closesOnly = !!s.closes;
  const drawn = closesOnly && done.drawn;
  return (
    <div className="ta-table-wrap">
      {!drawn && (
        <div className={`ta-table${closesOnly ? " is-closes" : ""}${!closesOnly ? " is-rolling" : ""}`} role="table" aria-label="November's open, high, low and close prices">
          <div role="row" className="ta-tr is-head"><span>Day</span><span>Open</span><span>High</span><span>Low</span><span>Close</span></div>
          {KULHAD_M3.map((b, i) => (
            <div role="row" key={b.time} className="ta-tr"><span>{label(i)}</span><span>{b.open}</span><span>{b.high}</span><span>{b.low}</span><span>{b.close}</span></div>
          ))}
        </div>
      )}
      {!closesOnly && <Pop delay={0.8} className="ta-tag">20 days × 4 numbers = 80 numbers*</Pop>}
      {closesOnly && !drawn && <Act icon={PiPlayFill} onClick={() => save({ drawn: true })}>Join the closes</Act>}
      {drawn && <Spark values={KULHAD_M3.map((b) => b.close)} w={340} h={160} dot label="November's made-up closes joined into a line" />}
      {drawn && <p className="ta-caption">Up to about ₹49.6*, a drop, then a steadier end near ₹47.7*.</p>}
    </div>
  );
}

/** Ch1 step 4: what the line showed vs the day's swing. */
export function Thin() {
  const b = day(N19);
  return (
    <div className="ta-thin">
      <svg viewBox="0 0 220 200" role="img" aria-label="19 November: the line drops 2.4 rupees close to close, the day swung 2.8 rupees">
        <Candle o={b.open} h={b.high} l={b.low} c={b.close} x={150} w={26} lo={45.8} hi={49.3} dim />
        <line x1="40" x2="150" y1={10 + (1 - (day(N19 - 1).close - 45.8) / 3.5) * 180} y2={10 + (1 - (b.close - 45.8) / 3.5) * 180} stroke={BLUE} strokeWidth="3" />
        <circle cx="40" cy={10 + (1 - (day(N19 - 1).close - 45.8) / 3.5) * 180} r="5" fill={BLUE} />
        <circle cx="150" cy={10 + (1 - (b.close - 45.8) / 3.5) * 180} r="5" fill={BLUE} />
      </svg>
      <div className="ta-two">
        <Pop className="ta-chip is-blue">The line shows −₹2.4*</Pop>
        <Pop delay={0.6} className="ta-chip">The day swung ₹2.8*</Pop>
      </div>
    </div>
  );
}

/** Ch2 steps 1–2: build one bar from 12 Nov's four prices; tap a price to light its tick. */
export function BuildBar({ s, done, save }) {
  const reduce = useReducedMotion();
  const b = day(N12);
  const built = s.read || done.built;
  const [hl, setHl] = useState(null);
  const lo = 45.8;
  const hi = 49.4;
  const y = (p) => 10 + (1 - (p - lo) / (hi - lo)) * 180;
  const chips = [["open", "Open", b.open], ["high", "High", b.high], ["low", "Low", b.low], ["close", "Close", b.close]];
  return (
    <div className="ta-build">
      <div className="ta-build-row">
        <div className="ta-ohlc-cards is-col">
          {chips.map(([k, t, v]) => (
            <button key={k} type="button" className={`ta-num${hl === k ? " is-on" : ""}`} aria-pressed={hl === k} onClick={() => setHl(hl === k ? null : k)} disabled={!built}>
              <small>{t}</small><b>₹{v}*</b>
            </button>
          ))}
        </div>
        <svg viewBox="0 0 160 200" role="img" aria-label="12 November as a bar: stick from low to high, open tick left, close tick right">
          {built && (
            <g stroke={GREEN} strokeLinecap="round">
              <motion.line x1="80" x2="80" y1={y(b.low)} y2={y(b.high)} strokeWidth={hl === "high" || hl === "low" ? 7 : 4} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.6 }} />
              <motion.line x1="50" x2="80" y1={y(b.open)} y2={y(b.open)} strokeWidth={hl === "open" ? 7 : 4} initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.7 }} />
              <motion.line x1="80" x2="110" y1={y(b.close)} y2={y(b.close)} strokeWidth={hl === "close" ? 7 : 4} initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 1.1 }} />
            </g>
          )}
          {built && s.read && <path d={`M60,${y(b.open) - 10} Q80,${y(48)} 100,${y(b.close) + 12}`} fill="none" stroke={MUTED} strokeDasharray="4 4" markerEnd="url(#ta-arrow)" />}
          <defs><marker id="ta-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={MUTED} /></marker></defs>
        </svg>
      </div>
      {!built && <Act icon={PiHammerFill} onClick={() => save({ built: true })}>Build it</Act>}
      {built && <p className="ta-caption">{s.read ? "Tap a price to light it up. Right tick above left: it closed higher." : "Stick: low to high. Left tick: open. Right tick: close."}</p>}
    </div>
  );
}

/** Ch2 step 3: two sticks, two rulers. */
export function Rulers() {
  const lo = 45.8;
  const hi = 49.4;
  const y = (p) => 10 + (1 - (p - lo) / (hi - lo)) * 180;
  const pair = [[N12, "₹3*"], [N22, "₹0.9*"]];
  return (
    <div className="ta-rulers">
      <svg viewBox="0 0 260 210" role="img" aria-label="12 November range 3 rupees, 22 November range 0.9 rupees">
        {pair.map(([i, r], k) => {
          const b = day(i);
          const x = 70 + k * 120;
          return (
            <g key={i}>
              <Candle o={b.open} h={b.high} l={b.low} c={b.close} x={x} kind="bar" lo={lo} hi={hi} />
              <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + k * 0.6 }}>
                <line x1={x + 26} x2={x + 26} y1={y(b.high)} y2={y(b.low)} stroke="#f59e0b" strokeWidth="2" />
                <text x={x + 32} y={(y(b.high) + y(b.low)) / 2} className="ta-svg-label">{r}</text>
              </motion.g>
              <text x={x} y="206" textAnchor="middle" className="ta-svg-label">{label(i)}</text>
            </g>
          );
        })}
      </svg>
      <div className="ta-two"><span className="ta-chip">Long stick: big swing</span><span className="ta-chip">Short stick: calm day</span></div>
    </div>
  );
}

/** Ch3 step 4: the 7 Nov wick, replayed after the guess. */
function WickReplay({ revealed, done, save }) {
  const reduce = useReducedMotion();
  const lo = 44.6;
  const hi = 49.4;
    const b = day(N07);
  const path = [b.open, 45.6, 46.4, b.high, 46.8, 45.9, b.close];
  const y = (p) => 10 + (1 - (p - lo) / (hi - lo)) * 180;
  const k = useTicker(path.length - 1, 350, revealed && done.played ? 1 : 0, false);
  return (
    <div className="ta-b2c">
      <svg viewBox="0 0 160 200" role="img" aria-label="7 November candle: small body near 45, upper wick to 47.6">
        <Candle o={b.open} h={b.high} l={b.low} c={b.close} x={80} w={30} lo={lo} hi={hi} dim={!revealed} hlWick={revealed} />
        {revealed && done.played && <motion.circle cx="80" r="7" fill={BLUE} animate={{ cy: y(path[Math.min(k, path.length - 1)]) }} transition={reduce ? NONE : SOFT} />}
      </svg>
      <Hidden revealed={revealed} hint="What happened on 7 Nov*? Guess first">
        {!done.played ? <Act icon={PiPlayFill} onClick={() => save({ played: true })}>Replay the day</Act> : <p className="ta-caption">Up to ₹47.6*, pushed back down. The wick is the trail.</p>}
      </Hidden>
    </div>
  );
}

const SCHEMES = [["Green / red", [GREEN, RED]], ["White / black", ["#e5e7eb", "#111827"]], ["Blue / red", [BLUE, RED]]];
/** Ch3: the 12 Nov bar becomes a candle; shadows; colours; the 7 Nov wick. */
export function BarToCandle({ s, revealed, done, save }) {
  const reduce = useReducedMotion();
  const [scheme, setScheme] = useState(0);
  const lo = 44.6;
  const hi = 49.4;
  if (s.mode === "wick") return <WickReplay revealed={revealed} done={done} save={save} />;
  if (s.mode === "colors") {
    const [up, down] = SCHEMES[scheme][1];
    return (
      <div className="ta-b2c">
        <svg viewBox="0 0 220 200" role="img" aria-label="12 November up candle and 19 November down candle">
          {[N12, N19].map((i, k) => { const b = day(i); return <Candle key={i} o={b.open} h={b.high} l={b.low} c={b.close} x={70 + k * 90} w={34} lo={lo} hi={hi} colors={[up, down]} />; })}
        </svg>
        <div className="ta-two"><span className="ta-chip">12 Nov*: closed up</span><span className="ta-chip">19 Nov*: closed down</span></div>
        <div className="ta-seg" role="group" aria-label="Colour scheme">
          {SCHEMES.map(([t], k) => <button key={t} type="button" aria-pressed={scheme === k} className={scheme === k ? "is-on" : ""} onClick={() => setScheme(k)}><PiPaletteBold aria-hidden="true" /> {t}</button>)}
        </div>
        <p className="ta-caption">Colours are a convention. The body tells you up or down.</p>
      </div>
    );
  }
  const b = day(N12);
  const asCandle = s.mode === "shadows" || done.morphed;
  return (
    <div className="ta-b2c">
      <svg viewBox="0 0 200 200" role="img" aria-label="12 November drawn as a candle: body from 46.3 to 48.9, tiny wicks">
        <motion.g key={asCandle ? "c" : "b"} initial={reduce ? false : { opacity: 0, scaleX: 0.4 }} animate={{ opacity: 1, scaleX: 1 }} style={{ originX: "100px" }} transition={reduce ? NONE : SPRING}>
          <Candle o={b.open} h={b.high} l={b.low} c={b.close} x={100} w={asCandle ? 44 : 30} lo={45.8} hi={49.4} kind={asCandle ? "candle" : "bar"} hlBody={asCandle && s.mode !== "shadows"} hlWick={s.mode === "shadows"} />
        </motion.g>
      </svg>
      {s.mode !== "shadows" && !asCandle && <Act icon={PiPlayFill} onClick={() => save({ morphed: true })}>Turn it into a candle</Act>}
      {s.mode !== "shadows" && asCandle && <Pop className="ta-tag">Body: ₹46.3* to ₹48.9*</Pop>}
      {s.mode === "shadows" && <div className="ta-two"><Pop className="ta-chip">Upper wick to ₹49.1*</Pop><Pop delay={0.4} className="ta-chip">Lower wick to ₹46.1*</Pop></div>}
    </div>
  );
}

/** Ch4 steps 1–2: buyers vs sellers pull a marker; the move is the body. */
export function Tug({ s, done, save }) {
  const reduce = useReducedMotion();
  const pick = s.mode === "draw" ? N22 : done.pick ?? null;
  const b = pick != null ? day(pick) : null;
  const shift = b ? Math.max(-1, Math.min(1, (b.close - b.open) / 2.6)) * 110 : 0;
  return (
    <div className="ta-tug">
      <div className="ta-rope">
        <span className="ta-team is-red">Sellers</span>
        <div className="ta-rope-line">
          <motion.i animate={{ x: s.mode === "draw" && !reduce ? [0, 30, -30, 15, -10, shift] : shift }} transition={reduce ? NONE : { duration: s.mode === "draw" ? 2.2 : 1, ...(s.mode === "draw" ? {} : SPRING) }} />
        </div>
        <span className="ta-team is-green">Buyers</span>
      </div>
      {b && (
        <svg key={pick} viewBox="0 0 120 200" role="img" aria-label={`${label(pick)} candle`}>
          <Candle o={b.open} h={b.high} l={b.low} c={b.close} x={60} w={36} lo={45.8} hi={49.4} />
        </svg>
      )}
      {s.mode !== "draw" && (
        <div className="wf-act-row">
          <Act ghost onClick={() => save({ pick: N12 })}>12 Nov*</Act>
          <Act ghost onClick={() => save({ pick: N19 })}>19 Nov*</Act>
        </div>
      )}
      {b && <Pop key={`t${pick}`} delay={0.6} className="ta-tag">{pick === N12 ? "Buyers pulled it up ₹2.6*: a long green body." : pick === N19 ? "Sellers pulled it down ₹2.4*: a long red body." : "Opened ₹46.5*, closed ₹46.6*: almost level. A tiny body."}</Pop>}
    </div>
  );
}

/** Ch4 step 3: rice markets to phone apps. */
export function Timeline() {
  const rows = [["1700s", "Rice traders in Japan use an early form of candles"], ["Early 1990s", "Candles catch on with traders outside Japan"], ["Today", "Most charting apps open on candles"]];
  return (
    <ol className="ta-timeline">
      {rows.map(([t, d], k) => <Pop as="li" key={t} delay={0.3 + k * 0.6}><b>{t}</b><span>{d}</span></Pop>)}
    </ol>
  );
}

/** Ch5 step 1: four numbers in, one candle out. Change the close and watch the colour. */
export function Builder({ done, save }) {
  const b = day(N27);
  const close = done.close ?? b.close;
  const drawn = done.drawn;
  const nudge = (d) => save({ close: Math.round(Math.min(b.high, Math.max(b.low, close + d)) * 10) / 10 });
  return (
    <div className="ta-build">
      <div className="ta-build-row">
        <div className="ta-ohlc-cards is-col">
          <div className="ta-num"><small>Open</small><b>₹{b.open}*</b></div>
          <div className="ta-num"><small>High</small><b>₹{b.high}*</b></div>
          <div className="ta-num"><small>Low</small><b>₹{b.low}*</b></div>
          <div className="ta-num is-edit"><small>Close</small><b>₹{close.toFixed(1)}*</b>
            {drawn && <span><button type="button" aria-label="Lower the close" onClick={() => nudge(-0.3)}><PiMinusBold /></button><button type="button" aria-label="Raise the close" onClick={() => nudge(0.3)}><PiPlusBold /></button></span>}
          </div>
        </div>
        <svg viewBox="0 0 120 200" role="img" aria-label={`Candle: open ${b.open}, high ${b.high}, low ${b.low}, close ${close.toFixed(1)}`}>
          {drawn && <Candle o={b.open} h={b.high} l={b.low} c={close} x={60} w={36} lo={44} hi={47.2} />}
        </svg>
      </div>
      {!drawn ? <Act icon={PiHammerFill} onClick={() => save({ drawn: true })}>Draw it</Act> : <p className="ta-caption">{close >= b.open ? "Close above the open: green." : "Close below the open: red."} Try the close buttons.</p>}
    </div>
  );
}

/** Ch5 step 2: replay 27 Nov: the dip, the bounce, the trail. */
export function Dip({ done, save }) {
  const reduce = useReducedMotion();
  const b = day(N27);
  const path = [b.open, 46.0, 45.2, b.low, 45.0, 45.9, 46.5, b.close];
  const k = useTicker(path.length - 1, 380, done.played ? 1 : 0, false);
  const lo = 44;
  const hi = 47.2;
  const y = (p) => 10 + (1 - (p - lo) / (hi - lo)) * 180;
  const seen = done.played ? path.slice(0, k + 1) : [];
  const deep = seen.length ? Math.min(...seen) : b.open;
  return (
    <div className="ta-b2c">
      <svg viewBox="0 0 160 200" role="img" aria-label="27 November replay: the price dips to 44.3 and is bought back to 46.8">
        {done.played && <line x1="80" x2="80" y1={y(b.open)} y2={y(deep)} stroke={GREEN} strokeWidth="3" strokeDasharray="3 3" />}
        {done.played && k >= path.length - 1 && <Candle o={b.open} h={b.high} l={b.low} c={b.close} x={80} w={34} lo={lo} hi={hi} hlWick />}
        <motion.circle cx="80" r="7" fill={BLUE} animate={{ cy: y(done.played ? path[k] : b.open) }} transition={reduce ? NONE : SOFT} />
      </svg>
      {!done.played ? <Act icon={PiPlayFill} onClick={() => save({ played: true })}>Replay 27 Nov*</Act> : <p className="ta-caption">Down ₹2.3* below the open, then bought back. The wick is the trail, not a forecast.</p>}
    </div>
  );
}

/** Ch5 step 3: a big green day, then face-down cards for the days after. */
export function AfterCards({ done, save }) {
  const reduce = useReducedMotion();
  const next = [N12 + 1, N12 + 2, N12 + 3, N12 + 4, N19];
  const open = done.open || 0;
  return (
    <div className="ta-after">
      <div className="ta-after-row">
        <div className="ta-card is-up"><small>12 Nov*</small><b>+₹2.6*</b><span>big green</span></div>
        {next.map((i, k) => {
          const b = day(i);
          const ch = Math.round((b.close - day(i - 1).close) * 10) / 10;
          const up = k < open;
          return (
            <motion.div key={i} className={`ta-card${up ? (ch >= 0 ? " is-up" : " is-down") : " is-back"}`} animate={{ rotateY: up ? 0 : 180 }} transition={reduce ? NONE : SPRING}>
              {up ? <><small>{label(i)}</small><b>{ch >= 0 ? "+" : "−"}₹{Math.abs(ch).toFixed(1)}*</b><span>close ₹{b.close}*</span></> : <PiCardsFill aria-hidden="true" />}
            </motion.div>
          );
        })}
      </div>
      {open < next.length ? <Act icon={PiCardsFill} onClick={() => save({ open: open + 1 })}>Flip the next day</Act> : <Pop className="ta-tag">Two small up days, then down to ₹46.3* within a week. Green described one day.</Pop>}
    </div>
  );
}
