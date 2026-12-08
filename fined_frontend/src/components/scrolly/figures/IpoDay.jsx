// WinterArc Day 10 v2 Chapter 2 — "IPO day" (Kulhad Co.*), drawn and
// animated with motion.
//   2.1 flip IPO day / a month later: Arjun's ₹ coin arcs to the Kulhad shop
//       (new outlets pop up) or to another investor (the shop shows ₹0), and
//       a share certificate flies back to Arjun;
//   2.2 "Play the three days": the demand bar springs past 1× to 15× while
//       people queue up for the one lot on offer;
//   2.3 after the reader's guess on the card, "Run the draw": a pointer spins
//       round a wheel of 15 applicants and slows to a stop on someone else;
//   2.4 a made-up listing day that draws itself from the ₹50 IPO price, and
//       four made-up past IPOs whose bars grow up and down.
// Saved as state.ipo = {day, played, drawn}. All numbers made up.
import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCertificateFill, PiStorefrontFill, PiStudentFill, PiTicketFill, PiUserFill } from "react-icons/pi";
import { Seg } from "./WaKit";
import { Coin, Num, ShopArt } from "./waArt";
import { NONE, SOFT, SPRING, useAfter, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, inr, pct } from "./winterarcDays815Math";

/** Points along a quadratic curve, for keyframes. */
const curve = (a, b, c, n = 6) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y };
  });

/* 2.1 · where Arjun's money goes */
const ARJUN = { x: 46, y: 104 };
const SHOP = { x: 250, y: 50 };
const OTHER = { x: 262, y: 160 };
const TO_SHOP = { a: ARJUN, b: { x: 140, y: 14 }, c: { x: 222, y: 52 } };
const TO_OTHER = { a: ARJUN, b: { x: 150, y: 196 }, c: { x: 240, y: 160 } };

function Flow({ day, texts }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const ipo = day === "ipo";
  const lane = ipo ? TO_SHOP : TO_OTHER;
  const go = curve(lane.a, lane.b, lane.c);
  const back = [...go].reverse();
  const d = (l) => `M${l.a.x} ${l.a.y} Q${l.b.x} ${l.b.y} ${l.c.x} ${l.c.y}`;
  return (
    <svg className="wk10w-flow" viewBox="0 0 320 206" role="img" aria-label={ipo ? texts.to_company : texts.to_seller}>
      <defs>
        <symbol id={`ipo-shop-${id}`} viewBox="0 0 200 200">
          <ShopArt />
        </symbol>
      </defs>
      {[TO_SHOP, TO_OTHER].map((l) => (
        <path key={l.c.y} d={d(l)} className="wk10w-lane" />
      ))}
      <motion.path key={`live-${day}`} d={d(lane)} className="wk10w-lane-live" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 0.9, ease: "easeInOut" }} />
      <g transform={`translate(${ARJUN.x} ${ARJUN.y})`}>
        <circle r="26" className="wk10w-arjun" />
        <g transform="translate(-15 -15)" className="wk10w-arjun-icon">
          <PiStudentFill size={30} />
        </g>
        <text y="42" textAnchor="middle" className="wk10w-label">
          Arjun
        </text>
      </g>
      <motion.g animate={{ opacity: ipo ? 1 : 0.45 }} transition={reduce ? NONE : SOFT}>
        <use href={`#ipo-shop-${id}`} x={SHOP.x - 34} y={SHOP.y - 40} width="68" height="68" />
        <text x={SHOP.x} y={SHOP.y + 42} textAnchor="middle" className="wk10w-label">
          Kulhad Co.*
        </text>
      </motion.g>
      <motion.g animate={{ opacity: ipo ? 0.45 : 1 }} transition={reduce ? NONE : SOFT}>
        <circle cx={OTHER.x} cy={OTHER.y} r="22" className="wk10w-other" />
        <g transform={`translate(${OTHER.x - 13} ${OTHER.y - 13})`} className="wk10w-other-icon">
          <PiUserFill size={26} />
        </g>
        <text x={OTHER.x} y={OTHER.y + 36} textAnchor="middle" className="wk10w-label">
          Another investor
        </text>
      </motion.g>
      {!reduce && (
        <motion.g key={`go-${day}`} initial={{ x: go[0].x, y: go[0].y, opacity: 0 }} animate={{ x: go.map((p) => p.x), y: go.map((p) => p.y), opacity: [0, 1, 1, 1, 1, 1, 0] }} transition={{ duration: 1.1, ease: "easeInOut", delay: 0.2 }}>
          <Coin r={11} />
        </motion.g>
      )}
      {!reduce && (
        <motion.g key={`back-${day}`} initial={{ x: back[0].x, y: back[0].y, opacity: 0 }} animate={{ x: back.map((p) => p.x), y: back.map((p) => p.y), opacity: [0, 1, 1, 1, 1, 1, 0] }} transition={{ duration: 1.1, ease: "easeInOut", delay: 1.35 }}>
          <g transform="translate(-11 -11)" className="wk10w-cert">
            <PiCertificateFill size={22} />
          </g>
        </motion.g>
      )}
      <AnimatePresence mode="wait">
        {ipo ? (
          <motion.g key="outlets" initial={reduce ? false : "hide"} animate="show" exit="hide" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 1.3 } } }}>
            {[0, 1, 2].map((i) => (
              <motion.g key={i} variants={{ hide: { opacity: 0, scale: 0 }, show: { opacity: 1, scale: 1, transition: SPRING } }} style={{ transformOrigin: `${292}px ${22 + i * 22}px` }}>
                <g transform={`translate(${284} ${12 + i * 22})`} className="wk10w-outlet">
                  <PiStorefrontFill size={18} />
                </g>
              </motion.g>
            ))}
          </motion.g>
        ) : (
          <motion.g key="zero" initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 1.3 }}>
            <rect x={SHOP.x + 22} y={SHOP.y - 46} width="38" height="20" rx="10" className="wk10w-zero" />
            <text x={SHOP.x + 41} y={SHOP.y - 32} textAnchor="middle" className="wk10w-zero-t">
              ₹0
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

/* 2.2 · demand for the one lot */
function Queue({ times, max }) {
  const reduce = useReducedMotion();
  const people = Math.round(times);
  return (
    <div className="wk10w-queue">
      <div className="wk10w-bar" aria-hidden="true">
        <motion.i className={times > 1 ? "is-over" : ""} initial={false} animate={{ width: `${(times / max) * 100}%` }} transition={reduce ? NONE : SOFT} />
        <b style={{ left: `${(1 / max) * 100}%` }}>1×</b>
      </div>
      <div className="wk10w-hall">
        <div className="wk10w-lot">
          <PiTicketFill aria-hidden="true" />
          <small>1 lot</small>
        </div>
        <div className="wk10w-people" aria-hidden="true">
          <AnimatePresence>
            {Array.from({ length: people }, (_, i) => (
              <motion.i key={i} className={i === 0 ? "is-arjun" : ""} initial={reduce ? false : { opacity: 0, y: -14, scale: 0.4 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0 }} transition={reduce ? NONE : { ...SPRING, delay: (i % 4) * 0.05 }}>
                {i === 0 ? <PiStudentFill /> : <PiUserFill />}
              </motion.i>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* 2.3 · the lottery wheel */
const WC = { x: 160, y: 112 };
const WR = 84;
const SPIN = 3.2;

function Wheel({ seats, arjun, winner, runKey, done, shown }) {
  const reduce = useReducedMotion();
  const step = 360 / seats;
  const target = 3 * 360 + winner * step;
  const seat = (i) => {
    const a = ((-90 + i * step) * Math.PI) / 180;
    return { x: WC.x + WR * Math.cos(a), y: WC.y + WR * Math.sin(a) };
  };
  return (
    <svg className="wk10w-wheel" viewBox="0 0 320 226" role="img" aria-label={done ? "The draw stopped on someone else" : `${seats} applicants for one lot`}>
      <circle cx={WC.x} cy={WC.y} r={WR + 22} className="wk10w-rim" />
      <circle cx={WC.x} cy={WC.y} r={WR - 22} className="wk10w-disc" />
      {Array.from({ length: seats }, (_, i) => {
        const p = seat(i);
        const me = i === arjun;
        const win = done && i === winner;
        return (
          <g key={i}>
            <motion.circle cx={p.x} cy={p.y} r="15" className={`wk10w-seat${me ? " is-arjun" : ""}${win ? " is-win" : ""}`} animate={win && !reduce ? { scale: [1, 1.35, 1.15] } : { scale: 1 }} transition={{ duration: 0.5 }} style={{ transformOrigin: `${p.x}px ${p.y}px` }} />
            <g transform={`translate(${p.x - 9} ${p.y - 9})`} className={me ? "wk10w-seat-me" : win ? "wk10w-seat-win" : "wk10w-seat-icon"}>
              {me ? <PiStudentFill size={18} /> : <PiUserFill size={18} />}
            </g>
          </g>
        );
      })}
      <text x={seat(arjun).x + 22} y={seat(arjun).y - 12} className="wk10w-me-label">
        Arjun
      </text>
      <g transform={`translate(${WC.x} ${WC.y})`}>
        <motion.g key={runKey} initial={reduce || !runKey ? false : { rotate: 0 }} animate={{ rotate: shown ? target : 0 }} transition={reduce || !runKey ? NONE : { duration: SPIN, ease: [0.15, 0.7, 0.25, 1] }}>
          <circle r={WR} fill="none" stroke="none" />
          <path d={`M-7 0 L0 ${-(WR - 24)} L7 0 Z`} className="wk10w-arm" />
        </motion.g>
        <circle r="18" className="wk10w-hub" />
        <g transform="translate(-10 -10)" className="wk10w-hub-icon">
          <PiTicketFill size={20} />
        </g>
      </g>
      <AnimatePresence>
        {done && (
          <motion.g initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={SPRING}>
            <rect x={seat(winner).x - 26} y={seat(winner).y + 18} width="52" height="18" rx="9" className="wk10w-won" />
            <text x={seat(winner).x} y={seat(winner).y + 30.5} textAnchor="middle" className="wk10w-won-t">
              1 lot
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

/* 2.4 · listing day */
const W = 300;
const H = 140;
const PAD = { l: 34, r: 46, t: 14, b: 18 };

function Listing({ listing, price }) {
  const reduce = useReducedMotion();
  const lo = 45;
  const hi = 55;
  const x = (i) => PAD.l + (i / (listing.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + ((hi - v) / (hi - lo)) * (H - PAD.t - PAD.b);
  const d = listing.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const area = `${d} L${x(listing.length - 1)} ${y(lo)} L${x(0)} ${y(lo)} Z`;
  const last = listing[listing.length - 1];
  const DRAW = 2.2;
  return (
    <svg className="wk10w-listing" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Made-up listing day: opens near ${inr(listing[1])}, ends at ${inr(last)}`}>
      {[46, 50, 54].map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="wk9-grid" />
          <text x={PAD.l - 5} y={y(v) + 3} textAnchor="end" className="wk9-tick">
            ₹{v}
          </text>
        </g>
      ))}
      <motion.path d={area} className="wk10w-area" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={reduce ? NONE : { delay: DRAW, duration: 0.5 }} />
      <line x1={PAD.l} x2={W - PAD.r} y1={y(price)} y2={y(price)} className="wk10-ipo-line" />
      <text x={W - PAD.r + 9} y={y(price) - 2} className="wk10-ipo-label">
        IPO
      </text>
      <text x={W - PAD.r + 9} y={y(price) + 8} className="wk10-ipo-label">
        ₹{price}
      </text>
      <motion.path d={d} className="wk10w-line" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: DRAW, ease: "linear" }} />
      {!reduce && (
        <motion.circle r="4" className="wk10w-dot" initial={{ cx: x(0), cy: y(listing[0]) }} animate={{ cx: listing.map((_, i) => x(i)), cy: listing.map((v) => y(v)) }} transition={{ duration: DRAW, ease: "linear" }} />
      )}
      <motion.circle cx={x(listing.length - 1)} cy={y(last)} r="4.5" className="wk10-live-dot" initial={reduce ? false : { scale: 0 }} animate={{ scale: [0, 1.5, 1] }} transition={reduce ? NONE : { delay: DRAW, duration: 0.4 }} style={{ transformOrigin: `${x(listing.length - 1)}px ${y(last)}px` }} />
      <text x={PAD.l} y={H - 3} className="wk9-tick">
        9:15
      </text>
      <text x={W - PAD.r} y={H - 3} textAnchor="middle" className="wk9-tick">
        3:30
      </text>
    </svg>
  );
}

export default function IpoDay({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 3);
  const s = state.ipo || {};
  const save = saver(onState, "ipo");
  const reduce = useReducedMotion();
  const [playKey, setPlayKey] = useState(0);
  const [drawKey, setDrawKey] = useState(0);
  const days = useTicker(c.days.length, c.msPerDay, playKey, s.played);
  const spunOut = useAfter(drawKey, SPIN * 1000 + 150);
  const times = days ? c.days[days - 1] : 0;

  if (at === 0) {
    const day = s.day || "ipo";
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <Seg label="Which day" value={day} onPick={(v) => save({ day: v })} options={[{ id: "ipo", label: c.texts.ipo }, { id: "later", label: c.texts.later }]} />
        <div className="wk10v-stage">
          <Flow day={day} texts={c.texts} />
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={day} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={reduce ? NONE : { duration: 0.25 }}>
            {day === "ipo" ? c.texts.to_company : c.texts.to_seller}
          </motion.p>
        </AnimatePresence>
        <p className="wf-foot">
          {inr(c.price)} a share · 1 lot = {c.lot} shares = {inr(c.price * c.lot)}
        </p>
      </div>
    );
  }

  if (at === 1) {
    const done = days >= c.days.length;
    const max = c.days[c.days.length - 1];
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10w-sub">
          <div className="wk10-sub-head">
            <strong>
              <Num value={times} format={(v) => `${(Math.round(v * 10) / 10).toLocaleString("en-IN")}×`} />
            </strong>
            <small>
              <Num value={times * c.lots} format={(v) => `${Math.round(v).toLocaleString("en-IN")} applied`} />
            </small>
          </div>
          <Queue times={times} max={max} />
          <div className="wk10-days">
            {c.days.map((d, i) => (
              <motion.span key={d} className={i < days ? "is-in" : ""} animate={i < days && !reduce ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ duration: 0.35 }}>
                Day {i + 1}
                <strong>{i < days ? `${d}×` : "–"}</strong>
              </motion.span>
            ))}
          </div>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={playKey > 0 && !done}
          onClick={() => {
            setPlayKey((k) => k + 1);
            save({ played: true });
          }}
        >
          {playKey || s.played ? c.texts.replay : c.texts.play}
        </motion.button>
        {done && (
          <p className="wf-out" aria-live="polite">
            {fill(c.texts.over, { n: max, a: (max * c.lots).toLocaleString("en-IN"), l: c.lots.toLocaleString("en-IN") })}
          </p>
        )}
      </div>
    );
  }

  if (at === 2) {
    const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
    const done = drawKey ? spunOut : !!s.drawn;
    const shown = drawKey > 0 || !!s.drawn;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[2]}</p>
        <div className="wk10v-stage">
          <Wheel seats={c.seats} arjun={c.arjunSeat} winner={c.winnerSeat} runKey={drawKey} done={done} shown={shown} />
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={!guessed || (drawKey > 0 && !done)}
          onClick={() => {
            setDrawKey((k) => k + 1);
            save({ drawn: true });
          }}
        >
          {drawKey || s.drawn ? c.texts.redraw : c.texts.draw}
        </motion.button>
        <p className={`wf-out${done ? " is-warn" : ""}`} aria-live="polite">
          {!guessed ? c.texts.guess_first : done ? c.texts.missed : `${c.seats} people want this one lot.`}
        </p>
      </div>
    );
  }

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[3]}</p>
      <div className="wk10v-stage">
        <Listing listing={c.listing} price={c.price} />
      </div>
      <p className="wf-out">{c.texts.listing}</p>
      <div className="wk10-past" role="list" aria-label={c.texts.past_title}>
        <small>{c.texts.past_title}</small>
        {c.past.map((p, i) => (
          <div key={p.name} role="listitem" className="wk10-past-row">
            <span>{p.name}</span>
            <span className="wk10w-track">
              <motion.i
                className={p.r < 0 ? "is-neg" : "is-pos"}
                style={{ width: `${(Math.abs(p.r) / 20) * 50}%`, [p.r < 0 ? "right" : "left"]: "50%", transformOrigin: p.r < 0 ? "right" : "left" }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduce ? NONE : { ...SOFT, delay: 0.4 + i * 0.15 }}
              />
            </span>
            <strong className={p.r < 0 ? "is-neg" : "is-pos"}>{pct(p.r, 0)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
