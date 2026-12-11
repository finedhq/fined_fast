// WinterArc Day 14 v2 Chapter 3 — "Card battle", drawn and animated with
// motion.
//   3.1 two cards, a flat and REIT units, flip over and their bars grow;
//   3.2 five challenges: play a card from Arjun's hand; the right one jumps
//       to the table, a wrong one shakes;
//   3.3 after the guess, play the final round: every asset card shakes and
//       says why it can't, then the emergency-fund card slides in and wins.
// Saved as state.deck = {shown, round, won, final}. Bars made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  PiBriefcaseFill,
  PiBuildingsFill,
  PiCardsFill,
  PiChartLineUpFill,
  PiCheckCircleFill,
  PiHouseFill,
  PiJarFill,
  PiLockFill,
  PiUserFill,
} from "react-icons/pi";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill } from "./winterarcDays815Math";

const ICONS = { etf: PiChartLineUpFill, ppf: PiLockFill, epf: PiBriefcaseFill, nps: PiUserFill, home: PiHouseFill, jar: PiJarFill };

function Property({ c, shown }) {
  const reduce = useReducedMotion();
  return (
    <div className="wk14v-prop">
      {[
        { id: "home", Icon: PiHouseFill, name: c.texts.home },
        { id: "reit", Icon: PiBuildingsFill, name: c.texts.reit },
      ].map((k, i) => (
        <motion.div
          key={`${k.id}-${shown}`}
          className={`wk14v-prop-card is-${k.id}`}
          initial={reduce || !shown ? false : { rotateY: 90 }}
          animate={{ rotateY: 0 }}
          transition={reduce ? NONE : { ...SPRING, delay: i * 0.15 }}
        >
          <span className="wk14v-prop-head">
            <k.Icon aria-hidden="true" /> {k.name}
          </span>
          {c.property.map((p, j) => (
            <div key={p.label} className="wk14v-prop-row">
              <small>{p.label}</small>
              <span className="wk14v-prop-track">
                <motion.span
                  initial={false}
                  animate={{ width: shown ? `${p[k.id]}%` : 0 }}
                  transition={reduce ? NONE : { ...SOFT, delay: 0.4 + i * 0.15 + j * 0.1 }}
                />
              </span>
            </div>
          ))}
        </motion.div>
      ))}
    </div>
  );
}

function Card({ card, state, why, onTap, disabled }) {
  const reduce = useReducedMotion();
  const Icon = ICONS[card.id];
  const shake = state === "wrong" || state === "lose";
  return (
    <motion.button
      type="button"
      className={`wk14v-card is-${card.id}${state ? ` is-${state}` : ""}`}
      disabled={disabled}
      onClick={onTap}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      initial={false}
      animate={shake && !reduce ? { x: [0, -6, 6, -4, 0] } : { x: 0, y: state === "win" ? -8 : 0 }}
      transition={shake && !reduce ? { duration: 0.45 } : reduce ? NONE : SPRING}
    >
      <Icon aria-hidden="true" className="wk14v-card-icon" />
      <strong>{card.label}</strong>
      <small>{why || card.job}</small>
    </motion.button>
  );
}

export default function DeckBattle({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.deck || {};
  const save = saver(onState, "deck");
  const reduce = useReducedMotion();
  const [wrong, setWrong] = useState(null);
  const [tries, setTries] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const round = s.round || 0;
  const won = s.won || [];
  const ch = c.challenges[Math.min(round, c.challenges.length - 1)];
  const done = round >= c.challenges.length;
  const guessed = state.guesses?.[steps?.[2]?.step_id] !== undefined;
  const final = runKey > 0 || !!s.final;

  const play = (id) => {
    if (id === ch.win) {
      setWrong(null);
      save({ round: round + 1, won: [...won, id] });
    } else {
      setTries((t) => t + 1);
      setWrong(`${id}-${round}-${tries}`);
    }
  };

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && (
        <>
          <div className="wk10v-stage wk14v-stage wk14v-persp">
            <Property c={c} shown={!!s.shown} />
          </div>
          <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!!s.shown} onClick={() => save({ shown: true })}>
            <PiCardsFill aria-hidden="true" /> {c.texts.show}
          </motion.button>
          <p className="wf-foot">{c.texts.foot}</p>
        </>
      )}
      {at === 1 && (
        <>
          <div className="wk10v-stage wk14v-stage wk13v-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={done ? "done" : ch.id}
                className="wk14v-challenge"
                initial={reduce ? false : { opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: 16 }}
                transition={reduce ? NONE : SPRING}
              >
                {done ? (
                  <>
                    <PiCheckCircleFill aria-hidden="true" /> {c.texts.all}
                  </>
                ) : (
                  <>
                    <small>Round {round + 1}</small> {ch.text}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="wk14v-hand">
              {c.hand.map((card) => {
                const isWon = won.includes(card.id);
                const isWrong = wrong && wrong.startsWith(`${card.id}-`);
                return <Card key={isWrong ? wrong : card.id} card={card} state={isWon ? "win" : isWrong ? "wrong" : null} disabled={done || isWon} onTap={() => play(card.id)} />;
              })}
            </div>
          </div>
          <p className="wf-out" aria-live="polite">{wrong ? c.texts.wrong : fill(c.texts.score, { n: won.length })}</p>
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk14v-stage wk13v-col">
            <div className="wk14v-challenge is-final">{c.final.text}</div>
            <div className="wk14v-hand">
              {c.hand.map((card) => (
                <Card key={`${card.id}-${runKey}`} card={card} state={final ? "lose" : null} why={final ? c.final.lose[card.id] : null} disabled />
              ))}
              <AnimatePresence>
                {final && (
                  <motion.div key={`jar-${runKey}`} initial={reduce ? false : { x: 120, opacity: 0, rotate: 8 }} animate={{ x: 0, opacity: 1, rotate: 0 }} transition={reduce ? NONE : { ...SPRING, delay: 0.8 }}>
                    <Card card={c.jar} state="win" disabled />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <motion.button
            type="button"
            className="wf-act"
            whileTap={{ scale: 0.97 }}
            disabled={!guessed}
            onClick={() => {
              setRunKey((k) => k + 1);
              save({ final: true });
            }}
          >
            <PiCardsFill aria-hidden="true" /> {c.texts.play}
          </motion.button>
          <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : final ? c.texts.final : ""}</p>
        </>
      )}
    </div>
  );
}
