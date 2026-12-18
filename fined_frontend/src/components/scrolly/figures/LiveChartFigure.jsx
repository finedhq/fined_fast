// The live chart as a chapter figure (WinterArc Days 22–24). Each scroll
// step picks its own chart setup from config.steps[step]: series, timeframe,
// chart type, indicators, levels, markers and the bars in view, so the chart
// changes with every step. Locked by default (the page scrolls freely);
// a step can set `explore: true` to let the reader drag and pinch it.
// config: { steps: [{ series, tf, type, until, show, levels, markers, range,
//   explore, note }] }. Every price is made-up*.
import { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiChartLineUp, PiHandTap } from "react-icons/pi";
import LiveChart from "../../livechart/LiveChart";
import { barsFor } from "../../livechart/series";
import { NONE, SOFT, SPRING } from "./waMotion";

export default function LiveChartFigure({ step = 0, config }) {
  const reduce = useReducedMotion();
  const s = useMemo(() => config.steps[Math.min(step, config.steps.length - 1)] || {}, [config, step]);
  const bars = useMemo(() => barsFor(s), [s]);
  const Icon = s.explore ? PiHandTap : PiChartLineUp;
  return (
    <div className="lcf">
      <motion.div
        key={`chart-${step}`}
        initial={reduce ? false : { opacity: 0.4, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reduce ? NONE : SOFT}
      >
        <LiveChart
          bars={bars}
          type={s.type || "candles"}
          show={s.show || { volume: true }}
          levels={s.levels || []}
          markers={s.markers || []}
          trendlines={s.trendlines || []}
          interactive={!!s.explore}
          embedded
          callouts={s.callouts || []}
          longLegend={!!s.longLegend}
          timeframe={s.tf || "1D"}
          range={s.range}
          fitKey={step}
          height={s.height || (s.show?.rsi || s.show?.macd ? 460 : 380)}
        />
      </motion.div>
      <AnimatePresence mode="wait" initial={false}>
        {s.note && (
          <motion.p
            key={s.note}
            className={`lcf-note${s.explore ? " is-live" : ""}`}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={reduce ? NONE : SPRING}
          >
            <motion.span
              className="lcf-icon"
              animate={s.explore && !reduce ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={s.explore && !reduce ? { duration: 1.4, repeat: Infinity } : NONE}
            >
              <Icon aria-hidden="true" />
            </motion.span>
            {s.note}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
