// WinterArc Day 18 v2 Chapter 3 — "Cheap can be a trap", drawn and animated
// with motion.
//   3.1 three cards (P/E 6, 20, 60) flip on a spring to reveal each
//       company's story and tag; the low-P/E card shakes when it turns out
//       to be the trap;
//   3.2 Kulhad's shop under a sky that changes with the market's mood
//       (rain cloud, sun-and-cloud, sun with sparkles); a price needle swings
//       on a spring and the P/E rolls, while the shop stays the same;
//   3.3 "Be the buyer": the reader steps a price from ₹30 to ₹100; a P/E
//       tape stretches and a growth meter fills with the yearly profit growth
//       needed to reach a P/E of 15 in five years. No marks.
// Saved as state.trap = {flipped, mood, price}. All numbers made up*.
import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { PiCloudRainFill, PiCloudSunFill, PiMinusBold, PiPlusBold, PiSparkleFill, PiSunFill } from "react-icons/pi";
import { Num, ShopArt } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill, growthNeeded, peRatio } from "./winterarcDays1630Math";

const MOOD_ICON = { gloomy: PiCloudRainFill, normal: PiCloudSunFill, excited: PiSunFill };

function Card({ x, on, onFlip }) {
  const reduce = useReducedMotion();
  const trap = x.id === "low";
  return (
    <motion.button
      type="button"
      className={`wk18-card is-${x.id}${on ? " is-on" : ""}`}
      aria-pressed={on}
      onClick={onFlip}
      whileTap={{ scale: 0.97 }}
      initial={false}
      animate={on ? { rotateY: [0, 90, 0], x: trap && !reduce ? [0, 0, -6, 6, -4, 0] : 0 } : { rotateY: 0 }}
      transition={reduce ? NONE : { duration: trap ? 1.1 : 0.6 }}
    >
      <span className="wk18-card-pe">P/E {x.pe}</span>
      {on ? (
        <>
          <strong>{x.name}</strong>
          <span className="wk18-card-story">{x.story}</span>
          <em>{x.tag}</em>
        </>
      ) : (
        <span className="wk18-card-q">Tap to flip</span>
      )}
    </motion.button>
  );
}

function Mood({ mood, price, eps }) {
  const reduce = useReducedMotion();
  const angle = useSpring(0, { stiffness: 70, damping: 10 });
  const target = ((price - 30) / 70) * 140 - 70; // ₹30 → −70°, ₹100 → +70°
  useEffect(() => {
    if (reduce) angle.jump(target);
    else angle.set(target);
  }, [target, reduce, angle]);
  const nx = useTransform(angle, (a) => 262 + 44 * Math.sin((a * Math.PI) / 180));
  const ny = useTransform(angle, (a) => 150 - 44 * Math.cos((a * Math.PI) / 180));
  const Icon = MOOD_ICON[mood];
  return (
    <svg viewBox="0 0 340 200" className="wk17-svg" role="img" aria-label={`${mood} market: price ₹${price}, P/E ${Math.round(peRatio(price, eps))}`}>
      <defs>
        <symbol id="wk18-shop" viewBox="0 0 200 200">
          <ShopArt />
        </symbol>
      </defs>
      <use href="#wk18-shop" x="22" y="56" width="130" height="130" />
      <AnimatePresence mode="wait">
        <motion.g key={mood} initial={reduce ? false : { y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={reduce ? NONE : SPRING}>
          <g transform="translate(64 6)" className={`wk18-sky is-${mood}`}>
            <Icon size={46} />
          </g>
          {mood === "excited" && !reduce &&
            [0, 1, 2].map((i) => (
              <motion.g key={i} animate={{ scale: [0.6, 1.1, 0.6], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.3 }} style={{ transformOrigin: `${40 + i * 50}px 30px` }}>
                <g transform={`translate(${32 + i * 50} 22)`} className="wk18-sparkle">
                  <PiSparkleFill size={16} />
                </g>
              </motion.g>
            ))}
        </motion.g>
      </AnimatePresence>
      <path d="M212 150 A50 50 0 0 1 312 150" className="wk18-dial" />
      <text x="214" y="168" className="wk18-tick-t">₹30</text>
      <text x="310" y="168" textAnchor="end" className="wk18-tick-t">₹100</text>
      <motion.line x1="262" y1="150" x2={nx} y2={ny} className="wk18-needle" />
      <circle cx="262" cy="150" r="6" className="wk10v-pivot" />
      <text x="262" y="190" textAnchor="middle" className="wk18-price">₹{price} a share</text>
    </svg>
  );
}

export default function TrapCards({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.trap || {};
  const save = saver(onState, "trap");
  const reduce = useReducedMotion();
  const flipped = s.flipped || [];

  if (at === 0) {
    const last = c.cards.find((x) => x.id === flipped.at(-1));
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk18-stage wk13v-col">
          <div className="wk18-cards">
            {c.cards.map((x) => (
              <Card key={x.id} x={x} on={flipped.includes(x.id)} onFlip={() => !flipped.includes(x.id) && save({ flipped: [...flipped, x.id] })} />
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p key={flipped.length} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
            {flipped.length === c.cards.length ? c.texts.all : last ? `${last.name}: ${last.tag}.` : c.texts.flip}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  if (at === 1) {
    const mood = c.moods.find((m) => m.id === s.mood) || c.moods[1];
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk18-stage is-sky">
          <Mood mood={mood.id} price={mood.price} eps={c.eps} />
        </div>
        <div className="wf-seg" role="group" aria-label="Market mood">
          {c.moods.map((m) => (
            <motion.button key={m.id} type="button" whileTap={{ scale: 0.97 }} className={`wf-seg-btn${mood.id === m.id ? " is-on" : ""}`} aria-pressed={mood.id === m.id} onClick={() => save({ mood: m.id })}>
              {m.label}
            </motion.button>
          ))}
        </div>
        <div className="wk16-stats is-two" aria-live="polite">
          <div className="wk10v-stat is-profit">
            <small>Profit per share</small>
            <strong>₹{c.eps.toFixed(2)}</strong>
          </div>
          <div className="wk10v-stat">
            <small>P/E</small>
            <strong><Num value={peRatio(mood.price, c.eps)} format={(v) => String(Math.round(v))} /></strong>
          </div>
        </div>
        <p className="wf-out">{c.texts.mood}</p>
      </div>
    );
  }

  const b = c.buyer;
  const price = s.price ?? b.start;
  const pe = peRatio(price, c.eps);
  const g = growthNeeded({ price, shares: b.shares, profit: b.profit, target: b.target, years: b.years });
  const set = (v) => save({ price: Math.min(b.max, Math.max(b.min, v)) });
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk18-stage wk13v-col">
        <div className="wk18-meter">
          <span>{c.texts.pe}</span>
          <div className="wk18-meter-track">
            <motion.i className="is-pe" initial={false} animate={{ width: `${Math.min(100, (pe / 45) * 100)}%` }} transition={reduce ? NONE : SOFT} />
          </div>
          <strong><Num value={pe} format={(v) => v.toFixed(1).replace(/\.0$/, "")} /></strong>
        </div>
        <div className="wk18-meter">
          <span>{c.texts.need}</span>
          <div className="wk18-meter-track">
            <motion.i className={`is-growth${g > 15 ? " is-hot" : ""}`} initial={false} animate={{ width: `${Math.max(2, Math.min(100, (g / 30) * 100))}%` }} transition={reduce ? NONE : SOFT} />
          </div>
          <strong><Num value={g} format={(v) => `${v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}%`} /></strong>
        </div>
      </div>
      <div className="wf-stepper" role="group" aria-label={c.texts.price}>
        <span className="wf-stepper-label">{c.texts.price}</span>
        <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="₹5 less" disabled={price <= b.min} onClick={() => set(price - b.step)}>
          <PiMinusBold aria-hidden="true" />
        </motion.button>
        <strong>₹{price}</strong>
        <motion.button type="button" className="stepper-btn" whileTap={{ scale: 0.9 }} aria-label="₹5 more" disabled={price >= b.max} onClick={() => set(price + b.step)}>
          <PiPlusBold aria-hidden="true" />
        </motion.button>
      </div>
      <p className="wf-out" aria-live="polite">{g <= 0 ? c.texts.shrink : fill(c.texts.needLine, { g: `${g.toFixed(1)}%` })}</p>
      <p className="wf-foot">{c.texts.foot}</p>
    </div>
  );
}
