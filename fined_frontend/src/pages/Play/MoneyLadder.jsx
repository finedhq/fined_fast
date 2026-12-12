// /play: the Money Ladder, the E-Summit IIT Bombay game (owner 2026-12-11).
// No sign-in. 5 levels that climb the way money does: budgeting, investing,
// mutual funds, trading, then F&O. Each is answered with a gesture (slider,
// swipe, yes/no) instead of A/B/C/D. One wrong answer ends the run. Clearing a
// level banks its points (20/40/60/80/100). Answers are checked here in the
// browser (owner's call); the end screen gives a code (gameCode.js) that the
// WinterArc join form fills in, and the hub turns it into Rush points.
// Look: the FinEd module page's light theme (purple for emphasis, gold for
// rewards, figures drawn from the numbers themselves).
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import {
  PiArrowLeftBold, PiArrowRightBold, PiArrowsClockwiseBold, PiCheckBold, PiCopyBold, PiXBold,
} from "react-icons/pi";
import useJoinWinterArc from "../WinterArc/useJoinWinterArc";
import { trackEvent } from "../../utils/analytics";
import { SCORES, makeCode, pendingCode, scoreOf, setPendingCode } from "./gameCode";
import "./MoneyLadder.css";

const AGUAFUEL = 200;
const IMAGICAA = 400;

const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const LEVELS = [
  {
    kind: "slider", tag: "Budgeting", art: "split",
    prompt: "You take home ₹40,000 a month. By the 50/30/20 rule, how much should you save?",
    hint: "50/30/20: 50% on needs, 30% on wants, 20% to savings.",
    min: 0, max: 20000, step: 1000, start: 0, ok: (v) => v === 8000,
    fmt: (v) => inr(v),
    reveal: "₹8,000 a month.",
    why: "20% of ₹40,000. Move it out on payday, before you spend, and live on the other ₹32,000.",
  },
  {
    kind: "swipe", tag: "Investing", art: "double", answer: "fact",
    prompt: "At 12% a year*, ₹1 lakh becomes ₹2 lakh in about 6 years.",
    hint: "Rule of 72: years to double ≈ 72 ÷ yearly return.",
    reveal: "Fact.",
    why: "72 ÷ 12 = 6. The rule of 72 works for any rate: at 8% money doubles in about 9 years.",
    note: "*An assumed rate. Returns are not guaranteed.",
  },
  {
    kind: "swipe", tag: "Mutual funds", art: "nav", answer: "myth",
    prompt: "Fund A's NAV is ₹15 and Fund B's is ₹450. Fund A is the cheaper buy.",
    reveal: "Myth.",
    why: "NAV is just the price of one unit. ₹1,500 buys ₹1,500 of either fund. What you earn depends on what the fund holds and its costs.",
  },
  {
    kind: "yesno", tag: "Trading", art: "order", answer: "yes",
    prompt: "You place a buy limit order at ₹100. The share is trading at ₹98. Can your order fill at ₹98?",
    reveal: "Yes.",
    why: "A buy limit order means \"₹100 or lower\". If sellers are at ₹98, you get ₹98.",
  },
  {
    kind: "slider", tag: "F&O", art: "traders",
    prompt: "Out of 100 people who traded F&O in India over three years, how many lost money?",
    min: 0, max: 100, step: 1, start: 50, ok: (v) => v >= 85 && v <= 98,
    fmt: (v) => `${v} of 100`,
    figShowsValue: true, // the chart already shows the guess in big type
    reveal: "93 out of 100.",
    why: "SEBI looked at over 1 crore F&O traders. 93% lost money, about ₹2 lakh each on average, costs included.",
    note: "Source: SEBI study of FY22 to FY24, Sept 2024.",
  },
];

const vibrate = (p) => {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* not supported */
  }
};

/* ---------------------------------------------------------------- figures -- */

// Counts a number from `from` to `to` once, after `delay` seconds
function useCount(from, to, duration = 1.4, delay = 0.2) {
  const [v, setV] = useState(from);
  useEffect(() => {
    const c = animate(from, to, { duration, delay, ease: [0.25, 0.8, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [from, to, duration, delay]);
  return v;
}

const SALARY = 40000;

function SplitArt({ value }) {
  // the take-home pay as one bar; the guess is the gold savings slice
  const pct = (value / SALARY) * 100;
  return (
    <div className="ml-art ml-art-split" aria-hidden="true">
      <div className="ml-fig-head">
        <span>Take-home pay</span>
        <b>{inr(SALARY)}</b>
      </div>
      <div className="ml-pay">
        <motion.span className="ml-pay-spend" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: [0.25, 0.8, 0.3, 1] }}>
          <small>Spend</small>
          <b>{inr(SALARY - value)}</b>
        </motion.span>
        <span className="ml-pay-save" style={{ width: `${pct}%` }}>
          {pct >= 16 && <b>Save</b>}
        </span>
      </div>
      <div className="ml-fig-foot">
        <span>The gold slice is what you save</span>
      </div>
    </div>
  );
}

function DoubleArt() {
  // ₹1 lakh growing at 12% a year, drawn to scale up to year 3; the rest is
  // left for the player (drawing it to year 6 would give the answer away)
  const W = 280;
  const H = 128;
  const X0 = 14;
  const X1 = W - 14;
  const Y0 = H - 22;
  const Y1 = 26;
  const at = (t) => {
    const v = 1.12 ** t; // 1 → 2.01
    return [X0 + (t / 6) * (X1 - X0), Y0 - ((v - 1) / 1.01) * (Y0 - Y1)];
  };
  const pts = Array.from({ length: 31 }, (_, i) => at((i / 30) * 6));
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${d} L${X1},${Y0} L${X0},${Y0} Z`;
  const t = useCount(0, 3, 1.5, 0.3);
  const [mx, my] = at(t);
  const amount = 100000 * 1.12 ** t;
  return (
    <div className="ml-art ml-art-double" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} className="ml-curve">
        <defs>
          <linearGradient id="ml-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4100bc" stopOpacity="0.18" />
            <stop offset="1" stopColor="#4100bc" stopOpacity="0" />
          </linearGradient>
          <clipPath id="ml-reveal"><rect x="0" y="0" width={mx} height={H} /></clipPath>
        </defs>
        {[1, 2, 3, 4, 5].map((y) => (
          <line key={y} x1={at(y)[0]} x2={at(y)[0]} y1={Y1 - 6} y2={Y0} className="grid" />
        ))}
        <line x1={X0} y1={Y1} x2={X1} y2={Y1} className="guide" />
        <text x={X0} y={Y1 - 7} className="lbl soft">₹2,00,000</text>
        <line x1={X0} y1={Y0} x2={X1} y2={Y0} className="axis" />
        <g clipPath="url(#ml-reveal)">
          <path d={area} fill="url(#ml-area)" />
          <path d={d} className="line" />
        </g>
        <rect x={at(3)[0]} y={Y1 - 6} width={X1 - at(3)[0]} height={Y0 - Y1 + 6} className="unknown" />
        <text x={(at(3)[0] + X1) / 2} y={(Y0 + Y1) / 2 + 8} className="qmark" textAnchor="middle">?</text>
        {[0, 1, 2, 3, 4, 5, 6].map((y) => (
          <text key={y} x={at(y)[0]} y={H - 6} className="tick" textAnchor={y === 0 ? "start" : y === 6 ? "end" : "middle"}>
            {y === 0 ? "Today" : `Yr ${y}`}
          </text>
        ))}
        <circle cx={mx} cy={my} r="9" className="halo" />
        <circle cx={mx} cy={my} r="5" className="dot end" />
      </svg>
      <span className="ml-curve-amt" style={{ left: `${(mx / W) * 100}%`, top: `${(my / H) * 100}%` }}>
        {inr(Math.round(amount / 1000) * 1000)}
      </span>
    </div>
  );
}

function NavArt() {
  // the same ₹1,500 cut into units: many small ones or a few big ones
  const funds = [
    { name: "Fund A", nav: 15, units: "100" },
    { name: "Fund B", nav: 450, units: "3.33" },
  ];
  return (
    <div className="ml-art ml-art-nav" aria-hidden="true">
      {funds.map((f, i) => (
        <motion.div key={f.name} className="ml-fund" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.12 }}>
          <span className="ml-fund-top">
            <span className="ml-fund-name">{f.name}</span>
            <span className="ml-fund-nav"><small>NAV</small> ₹{f.nav}</span>
          </span>
          <span className={`ml-units ${f.nav < 100 ? "is-many" : "is-few"}`}>
            {f.nav < 100
              ? Array.from({ length: 100 }, (_, k) => <i key={k} style={{ animationDelay: `${0.35 + k * 0.012}s` }} />)
              : [0, 1, 2, 3].map((k) => (
                <i key={k} className={k === 3 ? "part" : ""} style={{ animationDelay: `${0.5 + k * 0.22}s` }}>
                  {k < 3 ? "1 unit" : ""}
                </i>
              ))}
          </span>
          <span className="ml-fund-buy">₹1,500 buys <b>{f.units}</b> units</span>
        </motion.div>
      ))}
    </div>
  );
}

function OrderArt() {
  // the price slides down to ₹98 under a ₹100 limit, the quote ticking with it
  const prices = [101.6, 101.1, 101.4, 100.6, 100.9, 100.2, 99.4, 99.7, 98.8, 98.3, 98.5, 98];
  const W = 160;
  const H = 92;
  const y = (p) => 10 + ((102 - p) / 4.4) * (H - 20);
  const pts = prices.map((p, i) => [(i / (prices.length - 1)) * W, y(p)]);
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const k = useCount(0, prices.length - 1, 1.6, 0.25);
  const i0 = Math.floor(k);
  const quote = i0 >= prices.length - 1 ? prices.at(-1) : prices[i0] + (prices[i0 + 1] - prices[i0]) * (k - i0);
  const [ex, ey] = pts[Math.round(k)];
  return (
    <div className="ml-art ml-art-order" aria-hidden="true">
      <div className="ml-ticket-order">
        <span className="ml-order-side">Buy order</span>
        <span className="ml-order-row"><small>Type</small>Limit</span>
        <span className="ml-order-row"><small>Price</small>₹100.00</span>
        <span className="ml-order-row"><small>Qty</small>10</span>
        <span className="ml-order-status"><i />Open</span>
      </div>
      <div className="ml-ticker">
        <span className="ml-ticker-now">
          <small>Last traded</small>
          <span className={quote < 100 ? "is-below" : ""}>₹{quote.toFixed(2)}</span>
        </span>
        <svg viewBox={`0 0 ${W} ${H}`}>
          <rect x="0" y={y(100)} width={W} height={H - y(100)} className="zone" />
          <line x1="0" x2={W} y1={y(100)} y2={y(100)} className="limit" />
          <text x="2" y={y(100) + 12} className="limit-lbl">your limit ₹100</text>
          <motion.path d={d} className="price" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.25, ease: [0.25, 0.8, 0.3, 1] }} />
          <circle cx={ex} cy={ey} r="7" className="pulse" />
          <circle cx={ex} cy={ey} r="3.5" className="tip" />
        </svg>
      </div>
    </div>
  );
}

function TradersArt({ value }) {
  return (
    <div className="ml-art ml-art-traders" aria-hidden="true">
      <div className="ml-traders-big">
        <b>{value}</b>
        <span>lost money</span>
        <small>{100 - value} didn’t</small>
      </div>
      <div className="ml-dots">
        {Array.from({ length: 100 }, (_, i) => (
          <span
            key={i}
            className={i < value ? "is-loss" : ""}
            style={{ animationDelay: `${0.1 + i * 0.008}s`, transitionDelay: `${(i % 10) * 8}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function Art({ level, value }) {
  if (level.art === "split") return <SplitArt value={value} />;
  if (level.art === "double") return <DoubleArt />;
  if (level.art === "nav") return <NavArt />;
  if (level.art === "order") return <OrderArt />;
  return <TradersArt value={value} />;
}

/* ---------------------------------------------------------------- answers -- */

function SwipeCard({ level, onAnswer, locked }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const myth = useTransform(x, [-120, -24], [1, 0]);
  const fact = useTransform(x, [24, 120], [0, 1]);
  const gone = useRef(false);

  const fling = (side) => {
    if (gone.current || locked) return;
    gone.current = true;
    animate(x, side === "fact" ? 700 : -700, { duration: 0.35, ease: [0.3, 0.7, 0.4, 1] });
    setTimeout(() => onAnswer(side), 260);
  };

  return (
    <>
      <div className="ml-swipe-zone">
        <motion.div
          className="ml-card ml-card-swipe"
          style={{ x, rotate }}
          drag={locked ? false : "x"}
          dragSnapToOrigin
          dragElastic={0.9}
          onDragEnd={(_, info) => {
            if (info.offset.x > 110 || info.velocity.x > 600) fling("fact");
            else if (info.offset.x < -110 || info.velocity.x < -600) fling("myth");
          }}
        >
          <motion.span className="ml-stamp ml-stamp-myth" style={{ opacity: myth }}>Myth</motion.span>
          <motion.span className="ml-stamp ml-stamp-fact" style={{ opacity: fact }}>Fact</motion.span>
          <Art level={level} />
          <p className="ml-prompt">{level.prompt}</p>
          {level.hint && <p className="ml-clue">{level.hint}</p>}
        </motion.div>
      </div>
      <div className="ml-choice">
        <button type="button" className="ml-choice-btn is-myth" onClick={() => fling("myth")} disabled={locked}>
          <PiArrowLeftBold aria-hidden="true" /> Myth
        </button>
        <button type="button" className="ml-choice-btn is-fact" onClick={() => fling("fact")} disabled={locked}>
          Fact <PiArrowRightBold aria-hidden="true" />
        </button>
      </div>
      <p className="ml-hint">Swipe the card, or tap</p>
    </>
  );
}

function SliderCard({ level, onAnswer, locked }) {
  const [value, setValue] = useState(level.start);
  const [touched, setTouched] = useState(false);
  const pct = ((value - level.min) / (level.max - level.min)) * 100;
  return (
    <>
      <div className="ml-card">
        <Art level={level} value={value} />
        <p className="ml-prompt">{level.prompt}</p>
          {level.hint && <p className="ml-clue">{level.hint}</p>}
        <div className="ml-slider">
          {!level.figShowsValue && <output className="ml-slider-value">{level.fmt(value)}</output>}
          <input
            type="range"
            min={level.min}
            max={level.max}
            step={level.step}
            value={value}
            disabled={locked}
            style={{ "--pct": `${pct}%` }}
            aria-label={level.prompt}
            onChange={(e) => {
              setTouched(true);
              setValue(Number(e.target.value));
              vibrate(4);
            }}
          />
        </div>
      </div>
      <button type="button" className="ml-cta" disabled={locked || !touched} onClick={() => onAnswer(value)}>
        {touched ? <>Lock it in <PiCheckBold aria-hidden="true" /></> : "Drag the slider"}
      </button>
    </>
  );
}

function YesNoCard({ level, onAnswer, locked }) {
  return (
    <>
      <div className="ml-card">
        <Art level={level} />
        <p className="ml-prompt">{level.prompt}</p>
          {level.hint && <p className="ml-clue">{level.hint}</p>}
      </div>
      <div className="ml-choice">
        <motion.button type="button" whileTap={{ scale: 0.96 }} className="ml-choice-btn" disabled={locked} onClick={() => onAnswer("yes")}>
          <PiCheckBold aria-hidden="true" /> Yes
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.96 }} className="ml-choice-btn" disabled={locked} onClick={() => onAnswer("no")}>
          <PiXBold aria-hidden="true" /> No
        </motion.button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------- bits -- */

function Burst({ k }) {
  const bits = useMemo(
    () => Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2 + (k % 7) * 0.3;
      const d = 90 + ((i * 29) % 80);
      return { x: Math.cos(a) * d, y: Math.sin(a) * d - 30, r: (i * 47) % 360, c: i % 2 };
    }),
    [k],
  );
  return (
    <div className="ml-burst" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.span
          key={`${k}-${i}`}
          className={`ml-bit c${b.c}`}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 140], opacity: [1, 1, 0], rotate: b.r, scale: 0.6 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

function Progress({ cleared, current }) {
  return (
    <ol className="ml-progress" aria-label="Levels">
      {LEVELS.map((l, i) => {
        const state = i < cleared ? "done" : i === current ? "now" : "next";
        return <li key={l.tag} className={`is-${state}`} />;
      })}
    </ol>
  );
}

function Counter({ value }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const c = animate(shown, value, { duration: 0.8, onUpdate: (v) => setShown(Math.round(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{shown}</>;
}

function TopBar() {
  return (
    <header className="ml-top">
      <a href="/" className="ml-logo" aria-label="FinEd home">Fin<span>Ed</span></a>
      <span className="ml-sponsors">
        <img src="/sponsors/imagicaa-logo.png" alt="Imagicaa" />
        <img src="/sponsors/aguafuel-logo-black.png" alt="Aguafuel" />
      </span>
    </header>
  );
}

/* ---------------------------------------------------------------- screens -- */

function Intro({ onStart }) {
  return (
    <motion.section className="ml-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}>
      <motion.div className="ml-es" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <span className="ml-es-top">Live at</span>
        <b className="ml-es-name">E-Summit</b>
        <span className="ml-es-place">IIT Bombay</span>
        <span className="ml-es-tag">Only at the FinEd stall</span>
      </motion.div>
      <h1>The Money Ladder</h1>
      <p className="ml-sub">Five money questions, from your first budget to F&amp;O. One wrong answer and you’re out.</p>

      <ol className="ml-steps">
        {LEVELS.map((l, i) => (
          <motion.li
            key={l.tag}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
          >
            <span className="ml-step-n">{i + 1}</span>
            <span className="ml-step-tag">{l.tag}</span>
            <b>{SCORES[i]} pts</b>
          </motion.li>
        ))}
      </ol>

      <p className="ml-prize">
        Points go to your WinterArc account: <b>{AGUAFUEL}</b> gets an Aguafuel voucher, <b>{IMAGICAA}</b> gets Imagicaa passes.
      </p>
      <motion.button type="button" className="ml-cta" onClick={onStart} whileTap={{ scale: 0.97 }}>
        Start <PiArrowRightBold aria-hidden="true" />
      </motion.button>
      <p className="ml-fine">Free. No sign-in to play.</p>
    </motion.section>
  );
}

function Reward({ score, cleared, missed, onReplay }) {
  const join = useJoinWinterArc();
  const code = useMemo(() => (score ? makeCode(score) : ""), [score]);
  const [copied, setCopied] = useState(false);
  const won = cleared === LEVELS.length;
  // Keep this browser's best code waiting for the join form (a replay with a
  // lower score doesn't replace it)
  const keep = () => {
    if (code && score >= (scoreOf(pendingCode()) || 0)) setPendingCode(code);
  };
  useEffect(keep, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  const claim = () => {
    keep();
    trackEvent("game_claim", { game: "money_ladder", score });
    join();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the code is on screen anyway */
    }
  };

  return (
    <motion.section className="ml-reward" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
      {won && <Burst k={99} />}
      <p className="ml-eyebrow">{won ? "All 5 levels cleared" : `Out at level ${cleared + 1} of 5`}</p>
      <h2>{won ? "Perfect run." : score ? "Good climb." : "Tough first step."}</h2>

      {score > 0 ? (
        <motion.div
          className="ml-voucher"
          initial={{ opacity: 0, y: 24, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
        >
          <div className="ml-voucher-stub">
            <div className="ml-voucher-meta">
              <span>E-Summit · IIT Bombay</span>
              <span>WinterArc</span>
            </div>
            <div className="ml-voucher-pts">
              <b><Counter value={score} /></b>
              <span>Rush<br />points</span>
            </div>
            <div className="ml-voucher-pips" aria-label={`${cleared} of 5 levels cleared`}>
              {LEVELS.map((l, i) => <i key={l.tag} className={i < cleared ? "on" : ""} />)}
              <small>{cleared} of 5 levels</small>
            </div>
          </div>
          <div className="ml-voucher-cut" aria-hidden="true" />
          <div className="ml-voucher-body">
            <button type="button" className="ml-voucher-code" onClick={copy} aria-label={`Copy code ${code}`}>
              <small>Your code</small>
              <code>{code}</code>
              <span className="ml-voucher-copy">
                {copied ? <><PiCheckBold aria-hidden="true" /> Copied</> : <><PiCopyBold aria-hidden="true" /> Tap to copy</>}
              </span>
            </button>
            <div className="ml-prizes">
              {[
                { name: "Aguafuel", logo: "/sponsors/aguafuel-logo-black.png", at: AGUAFUEL },
                { name: "Imagicaa", logo: "/sponsors/imagicaa-logo.png", at: IMAGICAA },
              ].map((p, i) => (
                <div key={p.name} className="ml-prize-tile">
                  <img src={p.logo} alt={p.name} />
                  <span className="ml-prize-bar">
                    <motion.i initial={{ width: 0 }} animate={{ width: `${Math.min(100, (score / p.at) * 100)}%` }} transition={{ delay: 0.5 + i * 0.15, duration: 0.9 }} />
                  </span>
                  <small><b>{p.at} pts</b> · {p.at - score} to go</small>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <p className="ml-zero">No points this time. WinterArc is free, and every day you finish earns points.</p>
      )}

      {missed && (
        <p className="ml-missed">
          <b>{missed.tag}</b> got you. WinterArc covers it in a few minutes a day.
        </p>
      )}

      <motion.button type="button" className="ml-cta" onClick={claim} whileTap={{ scale: 0.97 }}>
        {score ? <>Sign up and claim {score} points</> : <>Join WinterArc free</>} <PiArrowRightBold aria-hidden="true" />
      </motion.button>
      <p className="ml-fine">
        {score ? "Sign up free with Google. Your code fills in by itself, and the points land in your account." : "Free with Google."} Earn more every day till 30 Dec.
      </p>
      <button type="button" className="ml-ghost" onClick={onReplay}>
        <PiArrowsClockwiseBold aria-hidden="true" /> Play again
      </button>
    </motion.section>
  );
}

/* ------------------------------------------------------------------- page -- */

export default function MoneyLadder() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState("intro"); // intro | play | right | wrong | end
  const [idx, setIdx] = useState(0);
  const [run, setRun] = useState(0); // remounts the cards on replay
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState(null);
  const level = LEVELS[idx];

  useEffect(() => {
    document.title = "The Money Ladder | FinEd at E-Summit, IIT Bombay";
  }, []);

  // A correct answer moves on by itself after a beat (tap to skip)
  useEffect(() => {
    if (phase !== "right") return undefined;
    const t = setTimeout(next, 3200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, idx]);

  const start = () => {
    trackEvent("game_start", { game: "money_ladder" });
    setPhase("play");
  };

  const answer = (given) => {
    if (phase !== "play") return;
    const ok = level.kind === "slider" ? level.ok(given) : given === level.answer;
    if (ok) {
      vibrate(30);
      setScore(SCORES[idx]);
      setPhase("right");
    } else {
      vibrate([70, 50, 70]);
      setMissed(level);
      setPhase("wrong");
      trackEvent("game_end", { game: "money_ladder", score, level: idx + 1 });
    }
  };

  function next() {
    if (idx + 1 >= LEVELS.length) {
      trackEvent("game_end", { game: "money_ladder", score: SCORES[idx], level: 5 });
      setPhase("end");
    } else {
      setIdx((i) => i + 1);
      setPhase("play");
    }
  }

  const replay = () => {
    setIdx(0);
    setScore(0);
    setMissed(null);
    setRun((r) => r + 1);
    setPhase("play");
  };

  const cleared = phase === "right" || (phase === "end" && !missed) ? idx + 1 : idx;
  const Card = level.kind === "swipe" ? SwipeCard : level.kind === "slider" ? SliderCard : YesNoCard;

  return (
    <div className={`ml ml-phase-${phase}`}>
      <div className="ml-shell">
        <TopBar />
        <AnimatePresence mode="wait">
          {phase === "intro" && <Intro key="intro" onStart={start} />}

          {(phase === "play" || phase === "right" || phase === "wrong") && (
            <motion.main key="game" className="ml-game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="ml-hud">
                <p className="ml-level">
                  Level {idx + 1} of 5 <span>{level.tag}</span>
                </p>
                <p className="ml-bank"><Counter value={score} /> <small>pts</small></p>
              </div>
              <Progress cleared={cleared} current={idx} />

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${run}-${idx}`}
                  className="ml-stage"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30 }}
                  animate={phase === "wrong" && !reduce ? { opacity: 1, y: 0, x: [0, -12, 10, -6, 4, 0] } : { opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -24 }}
                  transition={{ duration: 0.4 }}
                >
                  <Card level={level} onAnswer={answer} locked={phase !== "play"} />
                  {level.note && <p className="ml-note-fine">{level.note}</p>}
                </motion.div>
              </AnimatePresence>

              <AnimatePresence>
                {phase === "right" && (
                  <motion.button
                    type="button"
                    key="right"
                    className="ml-verdict is-right"
                    onClick={next}
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%" }}
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  >
                    {!reduce && <Burst k={idx} />}
                    <span className="ml-verdict-head">
                      <span className="ml-verdict-icon"><PiCheckBold aria-hidden="true" /></span>
                      <b>{level.reveal}</b>
                      <motion.span className="ml-plus" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.15, type: "spring" }}>
                        +{SCORES[idx] - (idx ? SCORES[idx - 1] : 0)}
                      </motion.span>
                    </span>
                    <span className="ml-verdict-why">{level.why}</span>
                    <span className="ml-verdict-next">
                      {idx + 1 < LEVELS.length ? `Level ${idx + 2}: ${LEVELS[idx + 1].tag}` : "See your points"} <PiArrowRightBold aria-hidden="true" />
                      <i className="ml-timer" />
                    </span>
                  </motion.button>
                )}
                {phase === "wrong" && (
                  <motion.div
                    key="wrong"
                    className="ml-verdict is-wrong"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 34, delay: 0.25 }}
                  >
                    <span className="ml-verdict-head">
                      <span className="ml-verdict-icon"><PiXBold aria-hidden="true" /></span>
                      <b>{level.reveal}</b>
                    </span>
                    <span className="ml-verdict-why">{level.why}</span>
                    <button type="button" className="ml-cta" onClick={() => setPhase("end")}>
                      {score ? `Keep your ${score} points` : "See what's next"} <PiArrowRightBold aria-hidden="true" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.main>
          )}

          {phase === "end" && (
            <Reward key={`end-${run}`} score={score} cleared={cleared} missed={missed} onReplay={replay} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
