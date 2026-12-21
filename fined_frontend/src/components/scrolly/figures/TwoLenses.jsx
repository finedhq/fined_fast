// WinterArc Day 22 v2 Chapter 1 — "Two ways to look", drawn and animated
// with motion.
//   1.1 one card that flips (rotateY spring) between the business lens
//       (Kulhad's profit, P/E and loans from Days 16–18) and the chart lens
//       (its made-up 60-day price line);
//   1.2 six questions: tap one, then the lens that asks it; wrong picks shake
//       back, right ones spring into their column;
//   1.3 two people (a 15-year investor, a few-days trader) whose lens badges
//       grow after the reader's guess to show which lens each leans on.
// Saved as state.lens = {flipped, placed}. Company numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiBriefcaseFill, PiChartLineUpFill, PiStorefrontFill, PiUserFill } from "react-icons/pi";
import CandleChart from "./CandleChart";
import { RISE60 } from "./kulhadPrices";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";

export default function TwoLenses({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.lens || {};
  const save = saver(onState, "lens");
  const reduce = useReducedMotion();
  const [pick, setPick] = useState(null);
  const [wrong, setWrong] = useState(null);
  const placed = s.placed || {};

  if (at === 0) {
    const chart = !!s.flipped;
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk22-stage" style={{ perspective: 800 }}>
          <motion.div className="wk22-lens" initial={false} animate={{ rotateY: chart ? 180 : 0 }} transition={reduce ? NONE : { ...SPRING, stiffness: 90 }} style={{ transformStyle: "preserve-3d" }}>
            <div className="wk22-face">
              <strong>
                <PiStorefrontFill aria-hidden="true" /> {c.texts.biz}
              </strong>
              <div className="wk22-tiles">
                {c.business.map((t) => (
                  <span key={t.label}>
                    <small>{t.label}</small>
                    <b>{t.value}</b>
                  </span>
                ))}
              </div>
            </div>
            <div className="wk22-face is-back">
              <strong>
                <PiChartLineUpFill aria-hidden="true" /> {c.texts.chart}
              </strong>
              <CandleChart days={RISE60} height={150} label="Kulhad's made-up price over 60 days" />
            </div>
          </motion.div>
        </div>
        <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} onClick={() => save({ flipped: !chart })}>
          {c.texts.flip}
        </motion.button>
        <p className="wf-out" aria-live="polite">{chart ? c.texts.chart_out : c.texts.biz_out}</p>
      </div>
    );
  }

  if (at === 1) {
    const place = (lens) => {
      if (!pick) return;
      const q = c.questions.find((x) => x.id === pick);
      if (q.lens === lens) {
        save({ placed: { ...placed, [pick]: lens } });
        setPick(null);
      } else {
        setWrong(pick);
        setTimeout(() => setWrong(null), 650);
      }
    };
    const waiting = c.questions.filter((q) => !placed[q.id]);
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk22-stage wk13v-col">
          <div className="wk22-cols">
            {["biz", "chart"].map((lens) => (
              <motion.button key={lens} type="button" className={`wk22-col${pick ? " is-ready" : ""}`} onClick={() => place(lens)} whileTap={{ scale: 0.98 }} disabled={!pick}>
                <strong>
                  {lens === "biz" ? <PiStorefrontFill aria-hidden="true" /> : <PiChartLineUpFill aria-hidden="true" />} {lens === "biz" ? c.texts.biz : c.texts.chart}
                </strong>
                <AnimatePresence>
                  {c.questions
                    .filter((q) => placed[q.id] === lens)
                    .map((q) => (
                      <motion.span key={q.id} initial={reduce ? false : { scale: 0.6, opacity: 0, y: -14 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={reduce ? NONE : SPRING}>
                        {q.text}
                      </motion.span>
                    ))}
                </AnimatePresence>
              </motion.button>
            ))}
          </div>
          {waiting.length > 0 && (
            <div className="wk17-chips">
              {waiting.map((q) => (
                <motion.button
                  key={q.id}
                  type="button"
                  className={`wk17-chip${pick === q.id ? " is-on" : ""}`}
                  aria-pressed={pick === q.id}
                  onClick={() => setPick(q.id)}
                  whileTap={{ scale: 0.96 }}
                  animate={wrong === q.id && !reduce ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  {q.text}
                </motion.button>
              ))}
            </div>
          )}
        </div>
        <p className={`wf-out${wrong ? " is-warn" : ""}`} aria-live="polite">{wrong ? c.texts.wrong : waiting.length ? c.texts.pick : c.texts.sorted}</p>
      </div>
    );
  }

  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk22-stage">
        <div className="wk22-people">
          {c.people.map((p, i) => (
            <div key={p.id} className="wk22-person">
              <i>
                <PiUserFill aria-hidden="true" />
              </i>
              <strong>{p.label}</strong>
              <div className="wk22-badges">
                {["biz", "chart"].map((lens) => (
                  <motion.span
                    key={lens}
                    className={`wk22-badge is-${lens}`}
                    initial={false}
                    animate={{ scale: guessed ? (p.lean === lens ? 1.25 : 0.8) : 1, opacity: guessed && p.lean !== lens ? 0.55 : 1 }}
                    transition={reduce ? NONE : { ...SPRING, delay: guessed ? 0.2 + i * 0.25 : 0 }}
                  >
                    {lens === "biz" ? <PiBriefcaseFill aria-hidden="true" /> : <PiChartLineUpFill aria-hidden="true" />} {lens === "biz" ? "Business" : "Chart"}
                  </motion.span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="wf-out" aria-live="polite">{guessed ? c.texts.people_out : c.texts.guess_first}</p>
    </div>
  );
}
