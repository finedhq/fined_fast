// Shared price chart for the WinterArc technical-analysis days (22–24): one
// data-driven SVG drawing used by every chart figure, so the reuse rule holds
// (a new chapter = new props, not a new chart). Draws a line or candles, a
// volume strip, horizontal levels, moving-average lines and markers, and can
// let the reader tap a day. Animated with motion; respects reduced motion.
// Data: [{o, h, l, c, v}] (kulhadPrices.js). Every series is made up*.
import { motion, useReducedMotion } from "motion/react";
import { NONE, SOFT, SPRING } from "./waMotion";

const pathOf = (pts) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/**
 * props: days, mode ("line" | "candle"), show (how many days are visible),
 * drawKey (changes to replay the draw-in), volume (bool), yMin / yMax,
 * levels [{y, label, tone, drawKey}], lines [{values, tone, label}], marks
 * [{i, label, tone, at: "high" | "low" | "close"}], pick (day index), onPick,
 * pulse (day index), height, label (screen-reader text).
 */
export default function CandleChart({ days, mode = "line", show, drawKey = 0, volume = false, yMin, yMax, levels = [], lines = [], marks = [], pick, onPick, pulse, height = 200, label }) {
  const reduce = useReducedMotion();
  const n = days.length;
  const vis = Math.min(n, show ?? n);
  const W = 340;
  const L = 34;
  const R = 8;
  const volH = volume ? 34 : 0;
  const T = 12;
  const B = height - 16 - volH;
  const lo = yMin ?? Math.floor(Math.min(...days.map((d) => d.l ?? d.c)) - 1);
  const hi = yMax ?? Math.ceil(Math.max(...days.map((d) => d.h ?? d.c)) + 1);
  const x = (i) => L + ((i + 0.5) / n) * (W - L - R);
  const y = (v) => B - ((v - lo) / (hi - lo)) * (B - T);
  const bw = Math.max(2, ((W - L - R) / n) * 0.62);
  const vmax = Math.max(...days.map((d) => d.v || 0), 1);
  const ticks = [lo, (lo + hi) / 2, hi];
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="wk22-chart" role="img" aria-label={label}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="wk22-grid" />
          <text x={L - 4} y={y(t) + 3} textAnchor="end" className="wk22-axis">₹{Math.round(t)}</text>
        </g>
      ))}
      {levels.map((lv) => (
        <g key={lv.label}>
          <motion.line
            key={`lv-${lv.drawKey ?? 0}`}
            x1={L}
            x2={W - R}
            y1={y(lv.y)}
            y2={y(lv.y)}
            className={`wk22-level is-${lv.tone || "neutral"}`}
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? NONE : { duration: 0.7 }}
          />
          <text x={W - R - 2} y={y(lv.y) - 4} textAnchor="end" className={`wk22-level-t is-${lv.tone || "neutral"}`}>{lv.label}</text>
        </g>
      ))}
      {mode === "line" ? (
        <motion.path
          key={`line-${drawKey}-${vis}`}
          d={pathOf(days.slice(0, vis).map((d, i) => [x(i), y(d.c)]))}
          className="wk22-line"
          initial={reduce || !drawKey ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={reduce ? NONE : { duration: 1.6, ease: "easeOut" }}
        />
      ) : (
        days.slice(0, vis).map((d, i) => {
          const up = d.c >= d.o;
          const top = y(Math.max(d.o, d.c));
          const bot = y(Math.min(d.o, d.c));
          return (
            <motion.g
              key={`${drawKey}-${i}`}
              initial={reduce || !drawKey ? false : { opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={reduce ? NONE : { ...SPRING, delay: Math.min(1.4, i * 0.02) }}
              style={{ transformOrigin: `${x(i)}px ${y(d.o)}px` }}
            >
              <line x1={x(i)} x2={x(i)} y1={y(d.h)} y2={y(d.l)} className={`wk22-wick ${up ? "is-up" : "is-down"}`} />
              <rect x={x(i) - bw / 2} y={top} width={bw} height={Math.max(1.2, bot - top)} rx="1" className={`wk22-body ${up ? "is-up" : "is-down"}${pick === i ? " is-pick" : ""}`} />
            </motion.g>
          );
        })
      )}
      {lines.map((ln) => {
        const pts = ln.values.slice(0, vis).map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
        return pts.length > 1 ? (
          <motion.path key={ln.label} d={pathOf(pts)} className={`wk22-ma is-${ln.tone}`} initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={reduce ? NONE : { duration: 1.2 }} />
        ) : null;
      })}
      {volume &&
        days.slice(0, vis).map((d, i) => {
          const h = (d.v / vmax) * (volH - 4);
          return (
            <motion.rect
              key={`v${i}`}
              x={x(i) - bw / 2}
              width={bw}
              className={`wk22-vol${pulse === i ? " is-pulse" : ""}${pick === i ? " is-pick" : ""}`}
              initial={false}
              animate={{ height: h, y: height - 14 - h }}
              transition={reduce ? NONE : SOFT}
            />
          );
        })}
      {marks.map((m) => {
        const d = days[m.i];
        if (!d || m.i >= vis) return null;
        const v = m.at === "low" ? d.l ?? d.c : m.at === "high" ? d.h ?? d.c : d.c;
        const below = m.at === "low";
        return (
          <motion.g key={`${m.label}-${m.i}`} initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: m.delay || 0 }} style={{ transformOrigin: `${x(m.i)}px ${y(v)}px` }}>
            <circle cx={x(m.i)} cy={y(v)} r="4" className={`wk22-mark is-${m.tone || "neutral"}`} />
            {m.label && (
              <text x={x(m.i)} y={y(v) + (below ? 14 : -8)} textAnchor="middle" className={`wk22-mark-t is-${m.tone || "neutral"}`}>{m.label}</text>
            )}
          </motion.g>
        );
      })}
      {pick != null && days[pick] && (
        <line x1={x(pick)} x2={x(pick)} y1={T} y2={height - 14} className="wk22-cursor" />
      )}
      {onPick &&
        days.slice(0, vis).map((_, i) => (
          <rect key={`hit${i}`} x={x(i) - (W - L - R) / n / 2} y={T} width={(W - L - R) / n} height={height - T - 14} className="wk22-hit" onClick={() => onPick(i)} />
        ))}
    </svg>
  );
}
