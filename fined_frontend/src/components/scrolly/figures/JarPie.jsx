// WinterArc Day 26 v2 Chapter 1 — "One pile, many jars", drawn and animated
// with motion.
//   1.1 five jars; tapping one tips it and its slice springs into the donut
//       while the centre total rolls up to ₹1 lakh;
//   1.2 after the guess, By jar / By type regroups the donut into equity,
//       debt, cash and gold;
//   1.3 All in shares / Arjun's mix: a bad year's loss bar springs to −20%
//       or about −6.8%.
// Saved as state.pie = {poured, view, mode}. All amounts made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiJarFill } from "react-icons/pi";
import Donut from "./Donut";
import { Num } from "./waArt";
import { Seg } from "./WaKit";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { inrBig, mixReturn } from "./winterarcDays1630Math";

const TONE = { equity: "equity", debt: "debt", cash: "cash", gold: "gold" };

export default function JarPie({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.pie || {};
  const save = saver(onState, "pie");
  const reduce = useReducedMotion();
  const poured = at === 0 ? s.poured || [] : c.jars.map((j) => j.id);
  const total = c.jars.filter((j) => poured.includes(j.id)).reduce((t, j) => t + j.amount, 0);
  const fade = (key, text, warn) => (
    <AnimatePresence mode="wait">
      <motion.p key={key} className={`wf-out${warn ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
        {text}
      </motion.p>
    </AnimatePresence>
  );

  if (at === 0 || at === 1) {
    const guessed = at === 1 && state.guesses?.[steps?.[1]?.step_id] !== undefined;
    const byType = at === 1 && guessed && s.view !== "jar";
    const parts = byType
      ? c.types.map((t) => ({ id: t.id, label: t.label, tone: TONE[t.id], value: c.jars.filter((j) => j.type === t.id).reduce((x, j) => x + j.amount, 0) }))
      : c.jars.map((j) => ({ id: j.id, label: j.label, tone: `${TONE[j.type]}${j.id === "kulhad" ? "2" : ""}`, value: poured.includes(j.id) ? j.amount : 0 }));
    return (
      <div className="wf-figure">
        <motion.p className="wf-note" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>{c.notes[at]}</motion.p>
        <div className="wk10v-stage wk26-stage">
          <div className="wk26-row">
            <Donut parts={parts} total={100000} value={total} format={(v) => inrBig(Math.round(v))} sub={byType ? "by type" : "by jar"} />
            <div className="wk26-jars">
              {(byType ? c.types : c.jars).map((x) => {
                const isJar = !byType;
                const on = isJar ? poured.includes(x.id) : true;
                const amt = isJar ? x.amount : c.jars.filter((j) => j.type === x.id).reduce((t, j) => t + j.amount, 0);
                const tone = isJar ? `${TONE[x.type]}${x.id === "kulhad" ? "2" : ""}` : TONE[x.id];
                return (
                  <motion.button
                    key={x.id}
                    type="button"
                    className={`wk26-jar is-${tone}${on ? " is-on" : ""}`}
                    disabled={at !== 0 || on}
                    onClick={() => save({ poured: [...poured, x.id] })}
                    whileTap={{ scale: 0.95 }}
                    animate={on && isJar && at === 0 && !reduce ? { rotate: [0, -18, 0] } : { rotate: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <PiJarFill aria-hidden="true" />
                    <span>{x.label}</span>
                    <b>{inrBig(amt)}</b>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
        {at === 1 && (
          <Seg
            label="Group"
            value={byType ? "type" : "jar"}
            onPick={(v) => guessed && save({ view: v })}
            options={[
              { id: "jar", label: c.texts.byjar },
              { id: "type", label: c.texts.bytype },
            ]}
          />
        )}
        {at === 0 ? fade(poured.length === c.jars.length ? "a" : "p", poured.length === c.jars.length ? c.texts.poured : c.texts.pour) : fade(byType ? "t" : guessed ? "j" : "g", byType ? c.texts.typed : guessed ? c.texts.byjar + "." : c.texts.guess_first)}
      </div>
    );
  }

  const mode = s.mode || "all";
  const weights = mode === "all" ? { equity: 100 } : c.types.reduce((m, t) => ({ ...m, [t.id]: c.jars.filter((j) => j.type === t.id).reduce((x, j) => x + j.amount, 0) / 1000 }), {});
  const r = mixReturn(weights, c.badYear);
  return (
    <div className="wf-figure">
      <motion.p className="wf-note" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }}>{c.notes[2]}</motion.p>
      <div className="wk10v-stage wk26-stage wk13v-col">
        <div className="wk26-year">
          {Object.entries(c.badYear).map(([k, v], i) => (
            <motion.span key={k} className={`is-${k}`} initial={reduce ? false : { opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={reduce ? NONE : { ...SPRING, delay: i * 0.08 }}>
              {c.types.find((t) => t.id === k).label} <b>{v > 0 ? "+" : "−"}{Math.abs(v)}%</b>
            </motion.span>
          ))}
        </div>
        <div className="wk26-loss">
          <span>{mode === "all" ? c.texts.all : c.texts.mix}</span>
          <div className="wk18-meter-track">
            <motion.i className="is-growth is-hot" initial={false} animate={{ width: `${(Math.abs(r) / 20) * 100}%` }} transition={reduce ? NONE : SOFT} />
          </div>
          <strong>
            <Num value={r} format={(v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}%`} />
          </strong>
        </div>
      </div>
      <Seg
        label="Pile"
        value={mode}
        onPick={(v) => save({ mode: v })}
        options={[
          { id: "all", label: c.texts.all },
          { id: "mix", label: c.texts.mix },
        ]}
      />
      {fade(mode, mode === "all" ? c.texts.all_out : c.texts.mix_out, mode === "all")}
    </div>
  );
}
