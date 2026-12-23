// A WinterArc question answered on the live chart (quiz format
// "chart_pick"). The reader taps a candle (pick "bar") or a price
// (pick "band"), sees what they picked, then locks it in. Only the locked
// answer goes to the server, which grades it; a tap never uses a try.
// Also used read-only (`readOnly`) to show a chart above a normal question.
import { useMemo, useState } from "react";
import LiveChart from "./LiveChart";
import { barsFor, symbolFor } from "./series";

const fmtDate = (t) =>
  new Date(`${t}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const TOOL_TYPES = [["candles", "Candles"], ["line", "Line"]];
const TOOL_TF = ["1D", "1W", "1M"];
const TOOL_IND = [["volume", "Vol"], ["sma20", "SMA 20"], ["rsi", "RSI"], ["macd", "MACD"]];

/**
 * d: the card's data. d.chart = { series, tf, type, until, show, levels,
 * markers, range, tools: ["type", "tf", "ind"], height }.
 * picked: the locked answer (once finished), tried: wrong tries so far.
 */
export default function ChartTask({ d, picked = null, onPick, tried = [], pending = null, readOnly = false }) {
  const c = useMemo(() => d.chart || {}, [d.chart]);
  const tools = c.tools || [];
  const [type, setType] = useState(c.type || "candles");
  const [tf, setTf] = useState(c.tf || "1D");
  const [ind, setInd] = useState({ volume: true, ...(c.show || {}) });
  const [sel, setSel] = useState(null);
  const [miss, setMiss] = useState(null);
  const answered = picked != null;
  const bars = useMemo(() => barsFor({ ...c, tf }), [c, tf]);
  const bands = useMemo(() => d.bands || [], [d.bands]);

  const choice = answered ? picked : sel;
  const bandOf = (id) => bands.find((b) => b.id === id);

  const markers = useMemo(() => {
    const m = [...(c.markers || [])];
    if (d.pick !== "bar") return m;
    const right = answered ? d.accept?.[0] : null;
    tried.forEach((t) => m.push({ time: t, position: "aboveBar", color: "#e11d48", shape: "arrowDown", text: "✗" }));
    if (choice && choice !== right) m.push({ time: choice, position: "aboveBar", color: answered ? "#e11d48" : "#2563eb", shape: "arrowDown", text: answered ? "Your pick" : "Picked" });
    if (right) m.push({ time: right, position: "aboveBar", color: "#16a34a", shape: "arrowDown", text: "Answer" });
    return m.filter((x) => bars.some((b) => b.time === x.time));
  }, [c.markers, d.pick, d.accept, answered, tried, choice, bars]);

  const levels = useMemo(() => {
    const l = [...(c.levels || [])];
    if (d.pick !== "band") return l;
    const show = (id, color, title) => {
      const b = bandOf(id);
      if (!b) return;
      l.push({ price: b.hi, color, title, dashed: true }, { price: b.lo, color, dashed: true });
    };
    if (choice) show(choice, answered && !(d.accept || []).includes(choice) ? "#e11d48" : answered ? "#16a34a" : "#2563eb", answered ? "Your pick" : "Picked");
    if (answered && !(d.accept || []).includes(picked)) show(d.accept?.[0], "#16a34a", "Answer");
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c.levels, d.pick, d.accept, bands, choice, answered, picked]);

  function onChartClick({ time, price }) {
    if (readOnly || answered || pending) return;
    setMiss(null);
    if (d.pick === "band") {
      const b = bands.find((x) => price >= x.lo && price < x.hi);
      if (!b) return setMiss("Tap inside the price range this question is about.");
      if (tried.includes(b.id)) return setMiss("You already tried that one. Pick another.");
      return setSel(b.id);
    }
    if (!time || !bars.some((b) => b.time === time)) return setMiss("Tap right on a day on the chart.");
    if (tried.includes(time)) return setMiss("You already tried that one. Pick another.");
    return setSel(time);
  }

  const selBar = d.pick === "bar" && choice ? bars.find((b) => b.time === choice) : null;
  // Days sit a pixel or two apart on a phone: nudge the pick one day at a time.
  const nudge = (k) => {
    const i = bars.findIndex((b) => b.time === sel) + k;
    if (i >= 0 && i < bars.length) { setSel(bars[i].time); setMiss(null); }
  };
  const selBand = d.pick === "band" && choice ? bandOf(choice) : null;
  const tog = (k) => setInd((s) => ({ ...s, [k]: !s[k] }));

  return (
    <div className="chart-task">
      {tools.length > 0 && !readOnly && (
        <div className="lcd-tools chart-task-tools">
          {tools.includes("type") && TOOL_TYPES.map(([k, l]) => (
            <button key={k} type="button" className={`lcd-btn ${type === k ? "on" : ""}`} onClick={() => setType(k)}>{l}</button>
          ))}
          {tools.includes("tf") && TOOL_TF.map((k) => (
            <button key={k} type="button" className={`lcd-btn ${tf === k ? "on" : ""}`} onClick={() => { setTf(k); setSel(null); }}>{k}</button>
          ))}
          {tools.includes("ind") && TOOL_IND.map(([k, l]) => (
            <button key={k} type="button" className={`lcd-btn ${ind[k] ? "on" : ""}`} onClick={() => tog(k)}>{l}</button>
          ))}
        </div>
      )}
      <LiveChart
        bars={bars}
        symbol={symbolFor(c.series)}
        type={type}
        show={ind}
        levels={levels}
        markers={markers}
        onChartClick={onChartClick}
        timeframe={tf}
        range={tf === (c.tf || "1D") ? c.range : undefined}
        fitKey={tf}
        embedded
        callouts={c.callouts || []}
        longLegend={!!c.long_legend}
        height={c.height || (ind.rsi || ind.macd ? 470 : 380)}
      />
      {!readOnly && !answered && (
        <div className="chart-task-pick" aria-live="polite">
          {miss && <span className="chart-task-miss">{miss}</span>}
          {!miss && !choice && <span className="chart-task-hint">{d.pick === "band" ? "Tap the chart at the price you mean." : "Tap a day on the chart to pick it."}</span>}
          {!miss && selBar && (
            <span className="chart-task-sel">
              <button type="button" className="chart-task-nudge" aria-label="One day earlier" onClick={() => nudge(-1)}>‹</button>
              <span>Picked: <b>{fmtDate(selBar.time)}</b> · close ₹{selBar.close.toFixed(1)} · vol {Math.round(selBar.volume / 1000)}K</span>
              <button type="button" className="chart-task-nudge" aria-label="One day later" onClick={() => nudge(1)}>›</button>
            </span>
          )}
          {!miss && selBand && <span>Picked: <b>{selBand.label || `₹${selBand.lo}–₹${selBand.hi}`}</b></span>}
          <button type="button" className="quiz-submit" disabled={!choice || !!pending} onClick={() => onPick(choice)}>
            Lock it in
          </button>
        </div>
      )}
    </div>
  );
}
