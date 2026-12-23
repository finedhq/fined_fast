// The figure for every chapter of the Technical Analysis course. Each scroll
// step names a `view`: a drawn scene that acts out the story (views in
// taViews*.jsx) or "chart", the live chart with optional drawn extras on top
// (TaChart.jsx). The live chart appears only when the step is about reading
// a chart.
// config: { steps: [{ view, ...props }] }. A step's answer can stay hidden
// until the reader has answered the step's tap-guess: `reveal: "c2s2"`.
// Buttons in a scene save under state.ta[step] so a replay is remembered.
// Every number is made-up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { NONE, SOFT } from "../waMotion";
import TaChart from "./TaChart";
import { VIEWS } from "./taViews";

export default function TaStage({ step = 0, config, state = {}, onState }) {
  const reduce = useReducedMotion();
  const i = Math.min(Math.max(step ?? 0, 0), config.steps.length - 1);
  const s = config.steps[i] || {};
  const guesses = state.guesses || {};
  const revealed = !s.reveal || guesses[s.reveal] != null;
  const done = (state.ta || {})[i] || {};
  const save = (patch) => onState((prev) => ({ ...prev, ta: { ...(prev.ta || {}), [i]: { ...((prev.ta || {})[i] || {}), ...patch } } }));
  const View = s.view === "chart" ? TaChart : VIEWS[s.view];
  return (
    <div className="ta-stage">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${s.view}-${i}`}
          className="ta-view"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -6, transition: { duration: 0.15 } }}
          transition={reduce ? NONE : SOFT}
        >
          {View ? <View s={s} step={i} revealed={revealed} done={done} save={save} guesses={guesses} /> : null}
        </motion.div>
      </AnimatePresence>
      {s.note && <p className="ta-note">{s.note}</p>}
    </div>
  );
}
