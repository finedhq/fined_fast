// WinterArc Day 21 v2 Chapter 3 — "Check before you pay", three gates,
// drawn and animated with motion.
//   3.1 "Run the mentor": a token walks toward three gates (SEBI register,
//       @valid UPI ID, official app); gate 1 slams shut with a red bar and the
//       token bounces back;
//   3.2 "Run the broker": the token passes all three, each gate lighting
//       green, and its payment ID chip shows the @valid form;
//   3.3 two report routes (1930, cybercrime.gov.in): tap one and its card
//       opens with when to use it, beside a "sooner is better" clock that
//       ticks.
// Saved as state.verify = {ran, broker, route}. Names and IDs made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCheckBold, PiGlobeFill, PiPhoneCallFill, PiProhibitBold, PiUserFill } from "react-icons/pi";
import { NONE, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";

const GX = [100, 180, 260];

function Gates({ c, who, runKey, done }) {
  const reduce = useReducedMotion();
  const r = c.runners[who];
  const stopAt = r.passes;
  const endX = stopAt >= c.gates.length ? 318 : GX[stopAt] - 30;
  return (
    <svg viewBox="0 0 340 180" className="wk17-svg" role="img" aria-label={stopAt >= c.gates.length ? `${r.name} passes all three gates` : `${r.name} is stopped at gate ${stopAt + 1}`}>
      <line x1="10" x2="330" y1="120" y2="120" className="wk19-track" />
      {c.gates.map((g, i) => {
        const shut = done && i === stopAt;
        const passed = done && i < stopAt;
        return (
          <g key={g.id}>
            <rect x={GX[i] - 4} y="64" width="8" height="58" rx="3" className="wk10v-post" />
            <motion.rect
              x={GX[i] - 20}
              y="82"
              width="40"
              height="10"
              rx="5"
              className={`wk21-bar${shut ? " is-shut" : passed ? " is-pass" : ""}`}
              initial={false}
              animate={{ rotate: shut ? 0 : passed ? -70 : -20 }}
              transition={reduce ? NONE : { ...SPRING, delay: done ? 0 : 0 }}
              style={{ transformOrigin: `${GX[i] - 20}px 87px` }}
            />
            <text x={GX[i]} y="146" textAnchor="middle" className="wk16-col-l">{i + 1}. {g.label}</text>
            {shut && (
              <motion.g initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING} style={{ transformOrigin: `${GX[i]}px 46px` }}>
                <g transform={`translate(${GX[i] - 12} 34)`} className="wk21-no">
                  <PiProhibitBold size={24} />
                </g>
              </motion.g>
            )}
            {passed && (
              <motion.g initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.3 }} style={{ transformOrigin: `${GX[i]}px 46px` }}>
                <g transform={`translate(${GX[i] - 12} 34)`} className="wk21-yes">
                  <PiCheckBold size={24} />
                </g>
              </motion.g>
            )}
          </g>
        );
      })}
      <motion.g
        key={`${who}-${runKey}`}
        initial={reduce || !runKey ? false : { x: 24 }}
        animate={runKey || done ? { x: stopAt >= c.gates.length ? endX : [24, endX + 18, endX] } : { x: 24 }}
        transition={reduce ? NONE : { duration: 1.6, ease: "easeInOut" }}
      >
        <circle cy="104" r="15" className={`wk21-token is-${who}`} />
        <g transform="translate(-10 94)" className="wk21-token-icon">
          <PiUserFill size={20} />
        </g>
      </motion.g>
      <text x="24" y="172" className="wk18-tick-t">{r.name} · pays to {r.upi}</text>
    </svg>
  );
}

export default function VerifyDesk({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.verify || {};
  const save = saver(onState, "verify");
  const reduce = useReducedMotion();
  const [live, setLive] = useState({ who: null, key: 0, done: false });

  const run = (who, field) => {
    const key = live.key + 1;
    setLive({ who, key, done: false });
    setTimeout(() => setLive((l) => (l.key === key ? { ...l, done: true } : l)), reduce ? 0 : 1600);
    save({ [field]: true });
  };

  if (at === 0 || at === 1) {
    const who = at === 0 ? "mentor" : "broker";
    const field = at === 0 ? "ran" : "broker";
    const mine = live.who === who;
    const runKey = mine ? live.key : 0;
    const done = mine ? live.done : !!s[field];
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[at]}</p>
        <div className="wk10v-stage wk21-stage">
          <Gates key={who} c={c} who={who} runKey={runKey} done={done} />
        </div>
        <ol className="wk21-hows">
          {c.gates.map((g) => (
            <li key={g.id}>
              <strong>{g.label}</strong> {g.how}
            </li>
          ))}
        </ol>
        <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={runKey > 0 && !done} onClick={() => run(who, field)}>
          {at === 0 ? c.texts.run_mentor : c.texts.run_broker}
        </motion.button>
        {done && <p className={`wf-out${at === 0 ? " is-warn" : ""}`} aria-live="polite">{at === 0 ? c.texts.stopped : c.texts.passed}</p>}
      </div>
    );
  }

  const route = c.routes.find((r) => r.id === s.route);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk21-stage wk13v-col">
        <div className="wk21-routes">
          {c.routes.map((r) => (
            <motion.button key={r.id} type="button" className={`wk21-route${s.route === r.id ? " is-on" : ""}`} aria-pressed={s.route === r.id} onClick={() => save({ route: r.id })} whileTap={{ scale: 0.97 }}>
              <motion.i animate={s.route === r.id && !reduce ? { rotate: [0, -15, 15, -10, 0] } : { rotate: 0 }} transition={{ duration: 0.6 }}>
                {r.id === "1930" ? <PiPhoneCallFill aria-hidden="true" /> : <PiGlobeFill aria-hidden="true" />}
              </motion.i>
              <strong>{r.label}</strong>
            </motion.button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {route && (
            <motion.div key={route.id} className="wk21-when" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
              {route.when}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="wf-out" aria-live="polite">{route ? "The sooner it's reported, the better the chance of freezing the money." : c.texts.route}</p>
    </div>
  );
}
