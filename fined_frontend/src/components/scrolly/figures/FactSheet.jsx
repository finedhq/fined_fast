// WinterArc Day 15 v2 Chapter 2 — "Read the factsheet", drawn and animated
// with motion.
//   2.1 Fund M's factsheet slides in line by line; tap a line and it lights
//       up while its meaning rises beneath;
//   2.2 paired bars (fund vs benchmark) grow for 1, 3 and 5 years; tap a
//       period to spotlight it and read the gap;
//   2.3 M and N side by side: tap a row and a winner badge springs to the
//       side that wins it (or settles in the middle for a tie).
// Saved as state.sheet = {line, col, rows}. All values made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiEqualsBold, PiFileTextFill } from "react-icons/pi";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { fill } from "./winterarcDays815Math";

function Sheet({ c, line, onPick }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="wk15v-sheet" initial={reduce ? false : { y: 30, opacity: 0, rotate: -2 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={reduce ? NONE : SPRING}>
      <div className="wk15v-sheet-head">
        <PiFileTextFill aria-hidden="true" /> {c.m.name} · Factsheet
      </div>
      {c.m.lines.map((l, i) => (
        <motion.button
          key={l.id}
          type="button"
          className={`wk15v-sheet-line${line === l.id ? " is-on" : ""}`}
          aria-pressed={line === l.id}
          initial={reduce ? false : { opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={reduce ? NONE : { ...SPRING, delay: 0.15 + i * 0.08 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onPick(l.id)}
        >
          <span>{l.label}</span>
          <strong>{l.value}</strong>
        </motion.button>
      ))}
    </motion.div>
  );
}

function Returns({ c, col, onPick }) {
  const reduce = useReducedMotion();
  const H = 110;
  const max = 25;
  return (
    <svg viewBox="0 0 360 160" className="wk15v-svg" role="img" aria-label="Fund M against its benchmark over 1, 3 and 5 years">
      <line x1="10" x2="350" y1={H + 10} y2={H + 10} className="wk15v-zero" />
      {c.m.returns.map((r, i) => {
        const x = 30 + i * 110;
        const on = col === r.id;
        return (
          <g key={r.id} className={`wk15v-col${on ? " is-on" : ""}`} onClick={() => onPick(r.id)} role="button" tabIndex={0} aria-label={r.label} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(r.id)}>
            <rect x={x - 8} y="0" width="96" height={H + 40} rx="10" className="wk15v-col-bg" />
            {[
              { k: "fund", v: r.fund, dx: 0 },
              { k: "bench", v: r.bench, dx: 42 },
            ].map((b) => {
              const h = (b.v / max) * H;
              return (
                <g key={b.k}>
                  <motion.rect
                    x={x + b.dx}
                    width="38"
                    rx="4"
                    className={`wk15v-bar is-${b.k}`}
                    initial={reduce ? false : { height: 0, y: H + 10 }}
                    animate={{ height: h, y: H + 10 - h }}
                    transition={reduce ? NONE : { ...SOFT, delay: 0.1 + i * 0.15 + (b.dx ? 0.08 : 0) }}
                  />
                  <text x={x + b.dx + 19} y={H + 6 - h} textAnchor="middle" className="wk15v-pct">
                    {b.v}%
                  </text>
                </g>
              );
            })}
            <text x={x + 40} y={H + 28} textAnchor="middle" className="wk15v-name">{r.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function FactSheet({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.sheet || {};
  const save = saver(onState, "sheet");
  const reduce = useReducedMotion();
  const line = c.m.lines.find((l) => l.id === s.line);
  const col = c.m.returns.find((r) => r.id === s.col);
  const rows = s.rows || [];
  const seen = c.compare.filter((r) => rows.includes(r.id));
  const tally = { m: seen.filter((r) => r.win === "m").length, n: seen.filter((r) => r.win === "n").length, t: seen.filter((r) => r.win === "tie").length };

  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[at]}</p>
      {at === 0 && (
        <>
          <div className="wk10v-stage wk15v-stage wk13v-col">
            <Sheet c={c} line={s.line} onPick={(id) => save({ line: id })} />
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={line?.id || "none"} className="wf-out" aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}>
              {line ? `${line.label}: ${/^[A-Z][a-z]/.test(line.note) ? line.note[0].toLowerCase() + line.note.slice(1) : line.note}` : c.texts.pick}
            </motion.p>
          </AnimatePresence>
        </>
      )}
      {at === 1 && (
        <>
          <div className="wk10v-stage wk15v-stage">
            <Returns c={c} col={s.col} onPick={(id) => save({ col: id })} />
          </div>
          <div className="wk15v-legend">
            <span className="is-fund">Fund M*</span>
            <span className="is-bench">Benchmark*</span>
          </div>
          <p className="wf-out" aria-live="polite">
            {col
              ? fill(c.texts.beat, {
                  label: col.label,
                  fund: col.fund,
                  bench: col.bench,
                  verdict: fill(col.fund >= col.bench ? c.texts.ahead : c.texts.behind, { d: Math.abs(col.fund - col.bench) }),
                })
              : c.texts.col}
          </p>
        </>
      )}
      {at === 2 && (
        <>
          <div className="wk10v-stage wk15v-stage wk13v-col">
            <div className="wk15v-cmp is-head">
              <span />
              <strong>Fund M*</strong>
              <strong>Fund N*</strong>
            </div>
            {c.compare.map((r, i) => {
              const shown = rows.includes(r.id);
              return (
                <motion.button
                  key={r.id}
                  type="button"
                  className={`wk15v-cmp${shown ? " is-shown" : ""}`}
                  aria-pressed={shown}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduce ? NONE : { ...SPRING, delay: i * 0.06 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => !shown && save({ rows: [...rows, r.id] })}
                >
                  <span>{r.label}</span>
                  <span className={shown && r.win === "m" ? "is-win" : ""}>
                    {r.m}
                    {shown && r.win === "m" && (
                      <motion.i initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
                        <PiCheckCircleFill aria-label="wins" />
                      </motion.i>
                    )}
                  </span>
                  <span className={shown && r.win === "n" ? "is-win" : ""}>
                    {r.n}
                    {shown && r.win === "n" && (
                      <motion.i initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
                        <PiCheckCircleFill aria-label="wins" />
                      </motion.i>
                    )}
                    {shown && r.win === "tie" && (
                      <motion.i className="is-tie" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={reduce ? NONE : SPRING}>
                        <PiEqualsBold aria-label="tie" />
                      </motion.i>
                    )}
                  </span>
                </motion.button>
              );
            })}
          </div>
          <p className="wf-out" aria-live="polite">
            {seen.length === 0 ? c.texts.row : seen.length < c.compare.length ? seen.at(-1).note : fill(c.texts.tally, tally)}
          </p>
          <p className="wf-foot">{c.texts.foot}</p>
        </>
      )}
    </div>
  );
}
