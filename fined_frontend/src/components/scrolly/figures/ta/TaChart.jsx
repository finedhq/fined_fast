// The live chart as a TA step, with small drawn extras around it:
//   play    "Play the year": the line draws itself day by day (until grows)
//   fog     the right side is hidden until "Lift the fog"
//   pile    people dots pile on near a peak; "Play on" shows the fall
//   compare two or three bars that grow to compare numbers
//   news    a newspaper card with a stamp ("Not on the chart")
//   risk    a red risk bar and a green hope bar for a practice plan
//   switch  Line / Bar / Candle buttons that redraw the same bars
//   squeeze "On a phone": the chart narrows until the bars blur
//   views   buttons that swap parts of the setup (a timeframe, an ending):
//           { options: [{ label, text, ...chart props }], afterGuess }
// Before the step's guess is answered, `before` props replace the chart's.
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiEyeBold, PiPlayFill, PiDeviceMobileBold, PiNewspaperFill } from "react-icons/pi";
import LiveChart from "../../../livechart/LiveChart";
import { barsFor, symbolFor } from "../../../livechart/series";
import { NONE, SPRING, useTicker } from "../waMotion";

const NO_LEVELS = [];
const has = (s, k) => (s.extras || []).some((e) => e.kind === k);
const get = (s, k) => (s.extras || []).find((e) => e.kind === k);

function Compare({ rows }) {
  const reduce = useReducedMotion();
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div className="ta-compare">
      {rows.map((r, k) => (
        <div key={r.label} className="ta-compare-row">
          <span>{r.label}</span>
          <div className="ta-compare-track">
            <motion.i className={`is-${r.tone || "ink"}`} initial={reduce ? false : { width: 0 }} animate={{ width: `${(r.value / max) * 100}%` }} transition={reduce ? NONE : { ...SPRING, delay: 0.2 + k * 0.25 }} />
          </div>
          <b>{r.text}</b>
        </div>
      ))}
    </div>
  );
}

export default function TaChart({ s, revealed, done, save }) {
  const reduce = useReducedMotion();
  const play = get(s, "play");
  const fog = get(s, "fog");
  const pile = get(s, "pile");
  const views = get(s, "views");
  const viewsOn = !!views && (revealed || !views.afterGuess);
  const vi = viewsOn ? done.view ?? (views.start || 0) : null;
  const [type, setType] = useState(s.type || "line");
  const [squeeze, setSqueeze] = useState(false);
  const base = useMemo(() => {
    const b = revealed ? s : { ...s, ...(s.before || {}) };
    return vi == null ? b : { ...b, ...views.options[vi] };
  }, [revealed, s, vi, views]);
  const full = useMemo(() => barsFor(base), [base]);
  const shown = useTicker(full.length, 12, play && done.played ? 1 : 0, !play || done.played);
  let bars = full;
  if (play) bars = done.played ? full.slice(0, Math.max(2, shown)) : full.slice(0, play.start || 2);
  if (fog && !done.lifted) bars = full.slice(0, fog.until + 1 - (base.from || 0));
  if (pile && !done.played) bars = full.slice(0, pile.until + 1 - (base.from || 0));
  const markers = (base.markers || []).filter((m) => bars.some((b) => b.time === m.time));
  const extras = s.extras || [];
  return (
    <div className={`ta-chart${extras.length ? " has-extras" : ""}${squeeze ? " is-squeezed" : ""}`}>
      {has(s, "switch") && (
        <div className="ta-seg" role="group" aria-label="Chart type">
          {[["line", "Line"], ["bars", "Bar"], ["candles", "Candle"]].map(([k, l]) => (
            <button key={k} type="button" aria-pressed={type === k} className={type === k ? "is-on" : ""} onClick={() => setType(k)}>{l}</button>
          ))}
        </div>
      )}
      <div className="ta-chart-box">
        <LiveChart
          bars={bars}
          type={has(s, "switch") ? type : base.type || "candles"}
          show={base.show || { volume: false }}
          levels={base.levels || NO_LEVELS}
          symbol={symbolFor(base.series)}
          markers={markers}
          interactive={!!base.explore}
          embedded
          callouts={base.callouts || []}
          longLegend={!!base.longLegend}
          timeframe={base.tf || "1D"}
          fitKey={`${bars.length}-${type}-${squeeze}-${vi}`}
          height={380}
        />
        {fog && !done.lifted && <div className="ta-fog" aria-hidden="true"><span>?</span></div>}
        {pile && (
          <div className="ta-pile" aria-hidden="true">
            {Array.from({ length: 12 }, (_, k) => (
              <motion.i key={k} className={done.played ? "is-red" : ""} initial={reduce ? false : { y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: k * 0.08 }} />
            ))}
          </div>
        )}
      </div>
      {viewsOn && (
        <div className="ta-seg" role="group" aria-label={views.label || "Switch the chart"}>
          {views.options.map((o, k) => (
            <button key={o.label} type="button" aria-pressed={vi === k} className={vi === k ? "is-on" : ""} onClick={() => save({ view: k })}>{o.label}</button>
          ))}
        </div>
      )}
      {viewsOn && views.options[vi].text && <p className="ta-caption" aria-live="polite">{views.options[vi].text}</p>}
      {play && !done.played && <button type="button" className="wf-act" onClick={() => save({ played: true })}><PiPlayFill aria-hidden="true" /> {play.label || "Play the year"}</button>}
      {pile && !done.played && <button type="button" className="wf-act" onClick={() => save({ played: true })}><PiPlayFill aria-hidden="true" /> {pile.label || "Play on"}</button>}
      {pile && done.played && <p className="ta-tag is-red">{pile.after}</p>}
      {fog && !done.lifted && <button type="button" className="wf-act" onClick={() => save({ lifted: true })}><PiEyeBold aria-hidden="true" /> {fog.label || "Lift the fog"}</button>}
      {fog && done.lifted && <p className="ta-tag">{fog.after}</p>}
      {has(s, "squeeze") && (
        <button type="button" className="wf-act is-ghost" aria-pressed={squeeze} onClick={() => setSqueeze((v) => !v)}>
          <PiDeviceMobileBold aria-hidden="true" /> {squeeze ? "Back to full size" : "Squeeze onto a phone"}
        </button>
      )}
      {extras.filter((e) => e.kind === "compare" && (revealed || !e.afterGuess)).map((e, k) => <Compare key={k} rows={e.rows} />)}
      {extras.filter((e) => e.kind === "news").map((e, k) => (
        <motion.div key={k} className="ta-news" initial={reduce ? false : { x: 40, opacity: 0, rotate: 3 }} animate={{ x: 0, opacity: 1, rotate: -1.5 }} transition={reduce ? NONE : { ...SPRING, delay: 0.4 }}>
          <PiNewspaperFill aria-hidden="true" />
          <div><small>{e.date}</small><strong>{e.title}</strong></div>
          <motion.em initial={reduce ? false : { scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={reduce ? NONE : { ...SPRING, delay: 1.1 }}>{e.stamp}</motion.em>
        </motion.div>
      ))}
      {extras.filter((e) => e.kind === "risk").map((e, k) => (
        <div key={k} className="ta-risk">
          <Compare rows={[{ label: "Could lose", value: e.risk, text: e.riskText, tone: "red" }, { label: "Hoping for", value: e.hope, text: e.hopeText, tone: "green" }]} />
        </div>
      ))}
    </div>
  );
}
