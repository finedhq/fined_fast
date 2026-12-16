/* WinterArc landing, Phase 2 (from 16 Dec): replaces "A few minutes a day"
   with Learn, Earn, Redeem in the same split layout. Left: the three steps
   (the active one lights up) and a short no-catch line. Right: one stage that
   plays the loop on repeat, in sync with the steps:
     Learn   a book opens and its lines write themselves, then a tick
     Earn    gold discs drop and stack, with a glow and sparkles
     Redeem  a gift box's lid lifts, light bursts out, confetti flies
   General on purpose: no brands and no coin logo. Pauses off screen; with
   reduced motion it shows each step's finished frame and nothing moves.
   Below 960px (one column: phones, small tablets) the stage is not shown and
   the steps are a plain list that does not cycle. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { PiBookOpenTextBold, PiCoinsBold, PiGiftBold, PiShieldCheckBold } from "react-icons/pi";
import { PHASE2 } from "./winterarcConfig";
import "./LandingPhase2.css";

const EASE = [0.16, 1, 0.3, 1];
const COIN = PHASE2.coinName;
const STEP_MS = 3600;
const WIDE_QUERY = "(min-width: 960px)";

function useWide() {
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}
const INK = "#171321";

const draw = (delay, duration = 0.5) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { delay, duration, ease: "easeInOut" }, opacity: { delay, duration: 0.01 } },
});

/* ---------- Learn: the book ---------- */
function Learn({ still }) {
  const m = (props) => (still ? {} : props);
  const lines = [
    // right page
    ["M200 118 Q240 112 282 114", 0.55], ["M200 138 Q240 132 282 134", 0.7], ["M200 158 Q236 153 268 155", 0.85],
    // left page
    ["M78 114 Q120 112 160 118", 0.35], ["M78 134 Q120 132 160 138", 0.45],
  ];
  return (
    <g>
      <motion.ellipse cx="180" cy="236" rx="120" ry="10" fill={INK} opacity="0.12" {...m({ initial: { scaleX: 0.6 }, animate: { scaleX: 1 }, transition: { duration: 0.6, ease: EASE } })} />
      <motion.g
        style={{ transformOrigin: "180px 220px" }}
        {...m({ initial: { scaleY: 0.2, opacity: 0 }, animate: { scaleY: 1, opacity: 1 }, transition: { duration: 0.55, ease: EASE } })}
      >
        <path d="M58 92 Q120 72 178 96 L178 226 Q120 204 58 222 Z" fill="url(#ler-page)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M302 92 Q240 72 182 96 L182 226 Q240 204 302 222 Z" fill="url(#ler-page)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M180 96 L180 228" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </motion.g>
      <g fill="none" stroke="#C9BEF5" strokeWidth="6" strokeLinecap="round">
        {lines.map(([d, delay]) => <motion.path key={d} d={d} {...(still ? {} : draw(delay))} />)}
      </g>
      <motion.g
        style={{ transformOrigin: "276px 186px" }}
        {...m({ initial: { scale: 0 }, animate: { scale: 1 }, transition: { delay: 1.15, type: "spring", stiffness: 320, damping: 16 } })}
      >
        <circle cx="276" cy="186" r="22" fill="#059669" stroke={INK} strokeWidth="3" />
        <motion.path d="M265 186 L273 194 L288 178" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
          {...(still ? {} : draw(1.35, 0.35))} />
      </motion.g>
    </g>
  );
}

/* ---------- Earn: discs stacking ---------- */
function Disc({ y, delay, still }) {
  return (
    <motion.g
      {...(still ? {} : {
        initial: { y: -150, opacity: 0 },
        animate: { y: 0, opacity: 1 },
        transition: { delay, type: "spring", stiffness: 210, damping: 15, mass: 0.9 },
      })}
    >
      <path d={`M126 ${y} L126 ${y + 16} A54 16 0 0 0 234 ${y + 16} L234 ${y} Z`} fill="#D98E00" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="180" cy={y} rx="54" ry="16" fill="url(#ler-gold)" stroke={INK} strokeWidth="3" />
      <ellipse cx="180" cy={y} rx="34" ry="9" fill="none" stroke="#B87400" strokeOpacity="0.55" strokeWidth="2" />
    </motion.g>
  );
}

function Sparkle({ x, y, s, delay, still }) {
  const d = `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`;
  return (
    <motion.path
      d={d}
      fill="#FFFFFF"
      stroke={INK}
      strokeWidth="2"
      style={{ transformOrigin: `${x}px ${y}px` }}
      {...(still ? {} : {
        initial: { scale: 0, rotate: -45 },
        animate: { scale: [0, 1.15, 0.9, 1], rotate: 0 },
        transition: { delay, duration: 0.7, ease: EASE },
      })}
    />
  );
}

function Earn({ still }) {
  return (
    <g>
      <motion.circle
        cx="180" cy="160" r="96" fill="url(#ler-glow)"
        {...(still ? {} : { initial: { scale: 0.4, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { delay: 0.2, duration: 1.2, ease: EASE } })}
        style={{ transformOrigin: "180px 160px" }}
      />
      <ellipse cx="180" cy="232" rx="78" ry="9" fill={INK} opacity="0.12" />
      <Disc y={202} delay={0.05} still={still} />
      <Disc y={176} delay={0.35} still={still} />
      <Disc y={150} delay={0.65} still={still} />
      <Disc y={124} delay={0.95} still={still} />
      <Sparkle x={262} y={96} s={16} delay={1.35} still={still} />
      <Sparkle x={98} y={124} s={11} delay={1.55} still={still} />
      <Sparkle x={248} y={162} s={8} delay={1.7} still={still} />
    </g>
  );
}

/* ---------- Redeem: the gift ---------- */
const BITS = [
  [-120, -70, "#FFB600", 0], [-86, -112, "#4A3AFF", 1], [-30, -128, "#059669", 0], [34, -126, "#FFB600", 1],
  [92, -104, "#4100BC", 0], [124, -62, "#FF6B9A", 1], [-132, -20, "#FF6B9A", 1], [136, -14, "#4A3AFF", 0],
];

function Redeem({ still }) {
  const lid = still
    ? { transform: "translate(-8px, -40px) rotate(-14deg)", transformBox: "view-box" }
    : undefined;
  return (
    <g>
      {/* light bursting out */}
      <g style={{ transformOrigin: "180px 140px" }}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (-170 + i * 17.8) * (Math.PI / 180);
          const x2 = 180 + Math.cos(a) * 118;
          const y2 = 140 + Math.sin(a) * 118;
          return (
            <motion.line
              key={i} x1="180" y1="140" x2={x2} y2={y2}
              stroke="#FFD45C" strokeWidth="6" strokeLinecap="round"
              {...(still ? { opacity: 0.55 } : draw(0.55 + i * 0.03, 0.4))}
            />
          );
        })}
      </g>
      <ellipse cx="180" cy="236" rx="92" ry="10" fill={INK} opacity="0.12" />
      {/* box */}
      <rect x="112" y="150" width="136" height="82" rx="10" fill="url(#ler-purple)" stroke={INK} strokeWidth="3" />
      <rect x="168" y="150" width="24" height="82" fill="#FFB600" stroke={INK} strokeWidth="3" />
      {/* lid, bow on top */}
      <motion.g
        style={{ transformOrigin: "120px 150px", ...lid }}
        {...(still ? {} : {
          initial: { x: 0, y: 0, rotate: 0 },
          animate: { x: [0, 0, -8], y: [0, 4, -40], rotate: [0, 0, -14] },
          transition: { duration: 0.75, times: [0, 0.35, 1], delay: 0.25, ease: EASE },
        })}
      >
        <rect x="102" y="124" width="156" height="30" rx="9" fill="#5B1FD6" stroke={INK} strokeWidth="3" />
        <rect x="168" y="124" width="24" height="30" fill="#FFB600" stroke={INK} strokeWidth="3" />
        <path d="M180 124 C 160 96, 132 104, 150 122 Z" fill="#FFD45C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M180 124 C 200 96, 228 104, 210 122 Z" fill="#FFD45C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      </motion.g>
      {/* confetti */}
      {BITS.map(([dx, dy, color, round], i) => (
        <motion.rect
          key={i}
          x="174" y="136" width="12" height="12" rx={round ? 6 : 2.5}
          fill={color} stroke={INK} strokeWidth="2"
          style={{ transformOrigin: "180px 142px" }}
          {...(still
            ? { transform: `translate(${dx} ${dy})` }
            : {
              initial: { x: 0, y: 0, scale: 0, rotate: 0 },
              animate: { x: dx, y: dy, scale: 1, rotate: (i % 2 ? 1 : -1) * 160 },
              transition: { delay: 0.6 + i * 0.03, duration: 0.9, ease: EASE },
            })}
        />
      ))}
    </g>
  );
}

const SCENES = [Learn, Earn, Redeem];

function Stage({ active, still }) {
  const Scene = SCENES[active];
  return (
    <svg className="ler-svg" viewBox="0 0 360 260" aria-hidden="true">
      <defs>
        <linearGradient id="ler-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F1EDFF" />
        </linearGradient>
        <linearGradient id="ler-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.5" stopColor="#FFC933" />
          <stop offset="1" stopColor="#F0A500" />
        </linearGradient>
        <linearGradient id="ler-purple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6D3BFF" />
          <stop offset="1" stopColor="#4100BC" />
        </linearGradient>
        <radialGradient id="ler-glow">
          <stop offset="0" stopColor="#FFD45C" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFD45C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <AnimatePresence mode="wait">
        <motion.g
          key={active}
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          <Scene still={still} />
        </motion.g>
      </AnimatePresence>
    </svg>
  );
}

export default function LearnEarnRedeem() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const wide = useWide();

  useEffect(() => {
    if (!wide || reduce || !inView || paused) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % 3), STEP_MS);
    return () => clearTimeout(t);
  }, [active, inView, reduce, paused, wide]);

  const steps = [
    { Icon: PiBookOpenTextBold, tone: "blue", title: "Learn", body: "A short, story-led lesson and 8 questions. A few minutes a day." },
    { Icon: PiCoinsBold, tone: "gold", title: "Earn", body: `Every right answer earns ${COIN}. Missed a day? It still pays half when you catch up.` },
    { Icon: PiGiftBold, tone: "purple", title: "Redeem", body: `Spend your ${COIN} on rewards from our partner brands, or on cash.` },
  ];

  return (
    <section className="wa-section" id="try" ref={ref}>
      <div className={`wa-wrap ${wide ? "wa-split" : "ler-narrow"}`}>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <h2>Learn. Earn. Redeem.</h2>
          <p className="wa-lede">A few minutes a day, and every one of them pays.</p>
          <ol className="wa-steps ler-steps">
            {steps.map(({ Icon, tone, title, body }, i) => (
              <li key={title} className={wide && active === i ? "is-active" : ""}>
                {wide ? (
                  <button
                    type="button"
                    className="ler-step"
                    aria-pressed={active === i}
                    onClick={() => { setActive(i); setPaused(true); }}
                  >
                    <span className={`wa-icon wa-icon-${tone}`}><Icon aria-hidden="true" /></span>
                    <span className="ler-step-text">
                      <span className="ler-step-title">{title}</span>
                      <span className="ler-step-body">{body}</span>
                    </span>
                  </button>
                ) : (
                  <div className="ler-step ler-step-static">
                    <span className={`wa-icon wa-icon-${tone}`}><Icon aria-hidden="true" /></span>
                    <span className="ler-step-text">
                      <span className="ler-step-title">{title}</span>
                      <span className="ler-step-body">{body}</span>
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ol>
          <p className="ler-nocatch">
            <PiShieldCheckBold aria-hidden="true" />
            <span><strong>No catch.</strong> Free to join, free to redeem, and no race to win.</span>
          </p>
        </motion.div>

        {wide && (
        <motion.div
          className="ler-stage"
          initial={reduce ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        >
          <div className="ler-stage-bg" aria-hidden="true" />
          <Stage active={active} still={!!reduce} />
          <div className="ler-rail" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s.title} className={`ler-rail-step${active === i ? " is-on" : ""}${i < active ? " is-done" : ""}`}>
                <span className="ler-rail-bar">
                  {active === i && !reduce && !paused && (
                    <motion.span
                      key={`${active}-fill`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                    />
                  )}
                </span>
                {s.title}
              </span>
            ))}
          </div>
        </motion.div>
        )}
      </div>
    </section>
  );
}
