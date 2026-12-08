// WinterArc Day 9 v2 Chapter 2 — "Six ways money goes wrong".
//   2.1 six cards, each a small moving scene from Mum's 30 years of investing
//       (a falling line, a shrinking thali, an unanswered chat, a locked
//       house, eggs in one basket, a seesaw); tap a card to flip it and name
//       the risk; "N of 6 named";
//   2.2 every card shows its shield and whether time helps (only market risk);
//   2.3 SEBI's riskometer: tap where a fund holding mostly company shares
//       would sit; the needle settles at Very High.
// Saved as state.scenes = {open, level}.
import { motion, useReducedMotion } from "motion/react";
import { PiArrowDownBold, PiArrowUpBold, PiChecksBold, PiHourglassHighFill, PiHouseFill, PiLockFill, PiShieldCheckFill } from "react-icons/pi";
import { Riskometer } from "./WaKit";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill } from "./winterarcDays815Math";

const LEVELS = ["Low", "Low to Moderate", "Moderate", "Moderately High", "High", "Very High"];
const LOOP = { repeat: Infinity, repeatDelay: 0.8 };

/** Six small looping scenes, 120×52, one per risk. Still when reduced motion is on. */
function Scene({ kind }) {
  const reduce = useReducedMotion();
  const loop = (t) => (reduce ? NONE : { ...LOOP, ...t });
  const still = (a, b) => (reduce ? b : a);
  let body;
  switch (kind) {
    case "fall":
      body = (
        <>
          <line x1="6" x2="114" y1="44" y2="44" className="wk9v-axis" />
          <motion.path d="M6 12 L26 10 L40 15 L54 13 L70 32 L86 36 L104 42" className="wk9v-fall" initial={false} animate={{ pathLength: still([0, 1, 1], 1) }} transition={loop({ duration: 2.2, times: [0, 0.7, 1] })} />
          <motion.g initial={false} animate={{ opacity: still([0, 0, 1], 1), scale: still([0.4, 0.4, 1], 1) }} transition={loop({ duration: 2.2, times: [0, 0.7, 1] })} style={{ transformOrigin: "104px 42px" }}>
            <circle cx="104" cy="42" r="3.5" className="wk9v-red" />
            <rect x="76" y="4" width="36" height="14" rx="7" className="wk9v-red" />
            <text x="94" y="14" textAnchor="middle" className="wk9v-tag-t">
              −20%
            </text>
          </motion.g>
        </>
      );
      break;
    case "thali":
      body = (
        <>
          <ellipse cx="40" cy="34" rx="30" ry="12" className="wk9v-plate" />
          <motion.g initial={false} animate={{ scale: still([1, 1, 0.72, 0.72], 0.8) }} transition={loop({ duration: 2.6, times: [0, 0.2, 0.7, 1] })} style={{ transformOrigin: "40px 32px" }}>
            <circle cx="28" cy="30" r="7" fill="#ffa94d" />
            <circle cx="44" cy="27" r="7" fill="#fcc419" />
            <circle cx="52" cy="35" r="6" fill="#69db7c" />
            <circle cx="34" cy="37" r="5" fill="#f8f9fa" stroke="#dee2e6" />
          </motion.g>
          <rect x="78" y="16" width="38" height="20" rx="6" className="wk9v-pricetag" />
          <motion.text x="97" y="30" textAnchor="middle" className="wk9v-price-t" initial={false} animate={{ opacity: still([1, 1, 0, 0], 0) }} transition={loop({ duration: 2.6, times: [0, 0.4, 0.5, 1] })}>
            ₹100
          </motion.text>
          <motion.text x="97" y="30" textAnchor="middle" className="wk9v-price-t is-up" initial={false} animate={{ opacity: still([0, 0, 1, 1], 1) }} transition={loop({ duration: 2.6, times: [0, 0.4, 0.5, 1] })}>
            ₹107
          </motion.text>
        </>
      );
      break;
    case "chat":
      body = (
        <>
          <motion.g initial={false} animate={{ x: still([-40, 0, 0], 0), opacity: still([0, 1, 1], 1) }} transition={loop({ duration: 3, times: [0, 0.2, 1] })}>
            <rect x="8" y="6" width="76" height="18" rx="8" className="wk9v-bubble" />
            <text x="14" y="18" className="wk9v-bubble-t">
              Your interest is due?
            </text>
          </motion.g>
          <motion.g initial={false} animate={{ opacity: still([0, 0, 1, 1], 1) }} transition={loop({ duration: 3, times: [0, 0.3, 0.4, 1] })} className="wk9v-seen">
            <g transform="translate(66 26)">
              <PiChecksBold size={14} />
            </g>
            <text x="82" y="37" className="wk9v-seen-t">
              Seen
            </text>
          </motion.g>
          {[0, 1, 2].map((i) => (
            <motion.circle key={i} cx={16 + i * 8} cy="42" r="2.5" className="wk9v-dots" initial={false} animate={{ opacity: still([0.2, 1, 0.2], 0.4) }} transition={reduce ? NONE : { duration: 0.9, repeat: Infinity, delay: i * 0.2 }} />
          ))}
        </>
      );
      break;
    case "house":
      body = (
        <>
          <g transform="translate(14 8)" className="wk9v-house">
            <PiHouseFill size={36} />
          </g>
          <motion.g initial={false} animate={{ rotate: still([0, -14, 14, -8, 0], 0) }} transition={loop({ duration: 1.2, repeatDelay: 1.4 })} style={{ transformOrigin: "46px 22px" }}>
            <g transform="translate(38 22)" className="wk9v-lock">
              <PiLockFill size={16} />
            </g>
          </motion.g>
          <text x="66" y="18" className="wk9v-sale-t">
            For sale
          </text>
          {[0, 1, 2, 3, 4].map((m) => (
            <motion.rect key={m} x={66 + m * 9} y="26" width="7" height="12" rx="2" className="wk9v-month" initial={false} animate={{ fill: still(["#e9ecef", "#e9ecef", "#fa5252", "#fa5252"], "#fa5252") }} transition={loop({ duration: 3, times: [0, 0.1 + m * 0.15, 0.15 + m * 0.15, 1] })} />
          ))}
          <text x="66" y="48" className="wk9v-small-t">
            month 5
          </text>
        </>
      );
      break;
    case "eggs":
      body = (
        <>
          <motion.g initial={false} animate={{ rotate: still([0, 0, 24, 24, 0], 0) }} transition={loop({ duration: 3, times: [0, 0.3, 0.5, 0.85, 1] })} style={{ transformOrigin: "60px 46px" }}>
            <path d="M38 28 L82 28 L76 46 L44 46 Z" className="wk9v-basket" />
            <path d="M42 28 Q60 6 78 28" className="wk9v-handle" />
          </motion.g>
          {[0, 1, 2].map((i) => (
            <motion.ellipse
              key={i}
              rx="5"
              ry="6.5"
              className="wk9v-egg"
              initial={false}
              animate={{ cx: still([50 + i * 10, 50 + i * 10, 84 + i * 8, 92 + i * 8], 50 + i * 10), cy: still([24, 24, 40, 50], 24), opacity: still([1, 1, 1, 0], 1) }}
              transition={loop({ duration: 3, times: [0, 0.4, 0.62, 0.8] })}
            />
          ))}
        </>
      );
      break;
    default:
      body = (
        <>
          <path d="M52 48 L60 34 L68 48 Z" className="wk9v-pivot" />
          <motion.g initial={false} animate={{ rotate: still([0, 0, 12, 12, 0], 10) }} transition={loop({ duration: 2.8, times: [0, 0.25, 0.5, 0.85, 1] })} style={{ transformOrigin: "60px 33px" }}>
            <rect x="12" y="30" width="96" height="6" rx="3" className="wk9v-beam" />
            <g transform="translate(12 12)" className="wk9v-up">
              <PiArrowUpBold size={14} />
            </g>
            <text x="28" y="24" className="wk9v-small-t">
              Rates
            </text>
            <g transform="translate(94 12)" className="wk9v-down">
              <PiArrowDownBold size={14} />
            </g>
            <text x="92" y="24" textAnchor="end" className="wk9v-small-t">
              Bond ₹
            </text>
          </motion.g>
        </>
      );
  }
  return (
    <svg viewBox="0 0 120 52" className="wk9-sc wk9v-sc" aria-hidden="true">
      {body}
    </svg>
  );
}

export default function RiskScenes({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.scenes || {};
  const save = saver(onState, "scenes");
  const open = s.open || [];
  const reduce = useReducedMotion();

  if (at === 2) {
    const level = s.level ?? null;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[2]}</p>
        <div className="wk9-dial">
          <Riskometer level={level} onPick={(k) => save({ level: k })} />
        </div>
        <p className="wf-out" aria-live="polite">
          {level == null ? c.texts.dial_pick : fill(c.texts.dial_after, { pick: LEVELS[level] })}
        </p>
        <p className="wf-foot">{c.texts.dial_foot}</p>
      </div>
    );
  }

  const shields = at === 1;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      <div className="wk9-scenes">
        {c.cards.map((k, i) => {
          const flipped = shields || open.includes(k.id);
          return (
            <button
              key={k.id}
              type="button"
              className={`wk9-card wk9v-card${flipped ? " is-flipped" : ""}${shields ? " is-shield" : ""}`}
              aria-pressed={flipped}
              disabled={shields}
              onClick={() => save({ open: open.includes(k.id) ? open : [...open, k.id] })}
            >
              <motion.span className="wk9-card-in" initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0, rotateY: flipped ? 180 : 0 }} transition={reduce ? NONE : { opacity: { delay: i * 0.07 }, y: { ...SPRING, delay: i * 0.07 }, rotateY: { type: "spring", stiffness: 120, damping: 14, delay: shields ? i * 0.08 : 0 } }}>
                <span className="wk9-face wk9-front">
                  <Scene kind={k.scene} />
                  <span className="wk9-line">{k.line}</span>
                  <em>{c.texts.tap}</em>
                </span>
                <span className="wk9-face wk9-back">
                  <strong>{k.risk}</strong>
                  <span className="wk9-line">{k.line}</span>
                  {shields && (
                    <>
                      <motion.span className="wk9-shield wk9v-shield" initial={reduce ? false : { opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 0.5 + i * 0.08 }}>
                        <PiShieldCheckFill aria-hidden="true" /> {k.shield}
                      </motion.span>
                      <span className={`wk9-time${k.time ? " is-yes" : ""}`}>
                        <PiHourglassHighFill aria-hidden="true" /> {k.time ? c.texts.time_yes : c.texts.time_no}
                      </span>
                    </>
                  )}
                </span>
              </motion.span>
            </button>
          );
        })}
      </div>
      {at === 0 && (
        <p className="wf-out" aria-live="polite">
          {open.length >= c.cards.length ? c.texts.all : fill(c.texts.opened, { n: open.length })}
        </p>
      )}
    </div>
  );
}
