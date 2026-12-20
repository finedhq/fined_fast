// WinterArc Day 19 v2 Chapter 3 — "A fair comparison", three scorecards,
// drawn and animated with motion.
//   3.1 tap a card and it flips (rotateY spring) from its headline total to
//       total + time + yearly rate, with a rate bar that grows;
//   3.2 "Take away inflation": a grey 6% block slides over each bar and the
//       rates roll down to their real returns (≈0.9 / 5.9 / 7.6%);
//   3.3 the reader taps the cards in order (1, 2, 3 badges spring on), then
//       "Check my order" marks it right or wrong and shows the true order.
// Saved as state.fair = {flipped, real, order, checked}. Numbers made up*.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiCheckCircleFill, PiXCircleFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING } from "./waMotion";
import { saver, stepAt } from "./waState";
import { cagr, realReturn, sipXirr } from "./winterarcDays1630Math";
import { WA19V2_CH2_SIP as SIP } from "./winterarcDay19v2Figures";

const yearly = (x) => (x.xirr ? sipXirr(SIP.amount, SIP.months, SIP.end) : cagr(x.start, x.end, x.years));

function Card({ x, open, real, inflation, badge, verdict, onTap }) {
  const reduce = useReducedMotion();
  const r = yearly(x);
  const shown = real ? realReturn(r, inflation) : r;
  return (
    <motion.button
      type="button"
      className={`wk19-card${open ? " is-open" : ""}${verdict ? ` is-${verdict}` : ""}`}
      aria-pressed={open}
      onClick={onTap}
      whileTap={{ scale: 0.97 }}
    >
      <AnimatePresence>
        {badge && (
          <motion.b className="wk19-badge" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0, transition: { duration: 0.1 } }} transition={reduce ? NONE : SPRING}>
            {badge}
          </motion.b>
        )}
      </AnimatePresence>
      <strong>{x.name}</strong>
      <span>{x.total}</span>
      {open ? (
        <motion.div className="wk19-card-back" initial={reduce ? false : { rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={reduce ? NONE : SPRING}>
          <small>{x.time}</small>
          <em>
            <Num value={shown} format={(v) => `${v.toFixed(1)}% a year`} />
          </em>
          <div className="wk19-rate">
            <motion.i initial={false} animate={{ width: `${Math.max(2, (shown / 15) * 100)}%` }} transition={reduce ? NONE : SOFT} />
            {real && <motion.i className="is-infl" initial={reduce ? false : { width: 0 }} animate={{ width: `${(inflation / 15) * 100}%` }} transition={reduce ? NONE : SOFT} style={{ left: `${Math.max(2, (shown / 15) * 100)}%` }} />}
          </div>
        </motion.div>
      ) : (
        <small className="wk19-card-q">Tap to flip</small>
      )}
      {verdict && (
        <i className="wk19-verdict">{verdict === "right" ? <PiCheckCircleFill aria-label="right place" /> : <PiXCircleFill aria-label="wrong place" />}</i>
      )}
    </motion.button>
  );
}

export default function ReturnCards({ step, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.fair || {};
  const save = saver(onState, "fair");
  const reduce = useReducedMotion();
  const flipped = s.flipped || [];
  const order = s.order || [];
  const right = [...c.cards].sort((a, b) => yearly(b) - yearly(a)).map((x) => x.id);

  if (at === 0) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk19-stage wk13v-col">
          <div className="wk19-cards">
            {c.cards.map((x) => (
              <Card key={x.id} x={x} open={flipped.includes(x.id)} inflation={c.inflation} onTap={() => !flipped.includes(x.id) && save({ flipped: [...flipped, x.id] })} />
            ))}
          </div>
        </div>
        <p className="wf-out" aria-live="polite">{flipped.length === c.cards.length ? c.texts.flipped : c.texts.flip}</p>
      </div>
    );
  }

  if (at === 1) {
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk19-stage wk13v-col">
          <div className="wk19-cards">
            {c.cards.map((x) => (
              <Card key={x.id} x={x} open real={!!s.real} inflation={c.inflation} onTap={() => save({ real: !s.real })} />
            ))}
          </div>
        </div>
        <motion.button type="button" className={`wf-act${s.real ? " is-alt" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ real: !s.real })}>
          {s.real ? c.texts.back : c.texts.infl}
        </motion.button>
        <AnimatePresence mode="wait">
          <motion.p key={s.real ? "r" : "n"} className={`wf-out${s.real ? " is-warn" : ""}`} aria-live="polite" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.12 } }}>
            {s.real ? c.texts.real_out : c.texts.nominal_out}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }

  const done = order.length === c.cards.length;
  const ok = done && order.every((id, i) => id === right[i]);
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk19-stage wk13v-col">
        <div className="wk19-cards">
          {c.cards.map((x) => {
            const i = order.indexOf(x.id);
            return (
              <Card
                key={x.id}
                x={x}
                open={!!s.checked}
                inflation={c.inflation}
                badge={i >= 0 ? String(i + 1) : null}
                verdict={s.checked ? (order[right.indexOf(x.id)] === x.id ? "right" : "wrong") : null}
                onTap={() => {
                  if (s.checked) return;
                  save({ order: i >= 0 ? order.filter((o) => o !== x.id) : [...order, x.id] });
                }}
              />
            );
          })}
        </div>
      </div>
      <motion.button type="button" className="wf-act" whileTap={{ scale: 0.97 }} disabled={!s.checked && !done} onClick={() => save(s.checked ? { checked: false, order: [] } : { checked: true })}>
        {s.checked ? c.texts.reset : c.texts.check}
      </motion.button>
      <p className={`wf-out${s.checked && !ok ? " is-warn" : ""}`} aria-live="polite">{s.checked ? (ok ? c.texts.right : c.texts.wrong) : c.texts.rank}</p>
    </div>
  );
}
