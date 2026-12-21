// A TradingView-style chart (TradingView's open-source Lightweight Charts)
// for teaching technical analysis on made-up data. Everything is driven by
// props, so a lesson step can switch indicators, add levels, draw lines,
// lock or unlock panning and listen for taps on the chart.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AreaSeries,
  BarSeries,
  CandlestickSeries,
  ColorType,
  createChart,
  createSeriesMarkers,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
} from "lightweight-charts";
import { ema, macd, rsi, sma, toLine } from "./indicators";
import "./LiveChart.css";

const UP = "#16a34a";
const DOWN = "#e11d48";
const INK = "#334155";
const GRID = "#eef2f7";

const fmtVol = (v) => (v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : `${Math.round(v / 1e3)}K`);

export default function LiveChart({
  bars,
  type = "candles",
  show = {},
  levels = [],
  trendlines = [],
  markers = [],
  interactive = true,
  onChartClick,
  symbol = "KULHAD*",
  timeframe = "1D",
  fitKey,
  range,
  embedded = false,
  callouts = [],
  longLegend = false,
  height = 520,
}) {
  const box = useRef(null);
  const chartRef = useRef(null);
  const mainRef = useRef(null);
  const clickRef = useRef(onChartClick);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    clickRef.current = onChartClick;
  });

  const closes = useMemo(() => bars.map((b) => b.close), [bars]);
  const indexOf = useMemo(() => new Map(bars.map((b, i) => [b.time, i])), [bars]);
  // Intraday bars carry a time of day (seconds), so the axis shows hours.
  const intraday = typeof bars[0]?.time === "number";

  // Create the chart once.
  useEffect(() => {
    const chart = createChart(box.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#ffffff" },
        textColor: INK,
        fontFamily: "Nunito, system-ui, sans-serif",
        fontSize: 12,
        attributionLogo: true,
        panes: { separatorColor: "#e2e8f0", enableResize: true },
      },
      grid: { vertLines: { color: GRID }, horzLines: { color: GRID } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: "#e2e8f0" },
      timeScale: { borderColor: "#e2e8f0", rightOffset: 4, barSpacing: 7 },
    });
    chartRef.current = chart;
    chart.subscribeClick((p) => {
      if (!clickRef.current || !p.point || !mainRef.current) return;
      const price = mainRef.current.coordinateToPrice(p.point.y);
      const time = p.time ?? chart.timeScale().coordinateToTime(p.point.x);
      clickRef.current({ time, price, paneIndex: p.paneIndex ?? 0 });
    });
    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  // Lock / unlock scrolling and zooming (locked steps keep page scroll free).
  useEffect(() => {
    // Inside a module page the wheel and vertical swipes must keep scrolling
    // the page: only drag, horizontal swipe and pinch move the chart.
    const scroll = interactive && embedded ? { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false } : interactive;
    const scale = interactive && embedded ? { mouseWheel: false, pinch: true, axisPressedMouseMove: true, axisDoubleClickReset: true } : interactive;
    chartRef.current?.applyOptions({ handleScroll: scroll, handleScale: scale });
  }, [interactive, embedded]);

  // (Re)build every series whenever the lesson config changes.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return undefined;
    const added = [];
    const add = (def, opts, pane = 0) => {
      const s = chart.addSeries(def, { priceLineVisible: false, lastValueVisible: false, ...opts }, pane);
      added.push(s);
      return s;
    };

    let main;
    if (type === "line") {
      main = add(LineSeries, { color: "#2563eb", lineWidth: 2, lastValueVisible: true });
      main.setData(bars.map((b) => ({ time: b.time, value: b.close })));
    } else if (type === "area") {
      main = add(AreaSeries, { lineColor: "#2563eb", topColor: "rgba(37,99,235,.28)", bottomColor: "rgba(37,99,235,0)", lastValueVisible: true });
      main.setData(bars.map((b) => ({ time: b.time, value: b.close })));
    } else {
      const def = type === "bars" ? BarSeries : CandlestickSeries;
      main = add(def, {
        upColor: UP, downColor: DOWN, borderUpColor: UP, borderDownColor: DOWN,
        wickUpColor: UP, wickDownColor: DOWN, lastValueVisible: true, priceLineVisible: true,
      });
      main.setData(bars.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    }
    mainRef.current = main;

    if (show.volume !== false) {
      const vol = add(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" } });
      vol.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
      vol.setData(bars.map((b) => ({ time: b.time, value: b.volume, color: b.close >= b.open ? "rgba(22,163,74,.35)" : "rgba(225,29,72,.35)" })));
    }
    if (show.sma20) add(LineSeries, { color: "#f59e0b", lineWidth: 2 }).setData(toLine(bars, sma(closes, 20)));
    if (show.ema50) add(LineSeries, { color: "#7c3aed", lineWidth: 2 }).setData(toLine(bars, ema(closes, 50)));

    let pane = 1;
    if (show.rsi) {
      const r = add(LineSeries, { color: "#7c3aed", lineWidth: 2, lastValueVisible: true }, pane);
      r.setData(toLine(bars, rsi(closes)));
      [70, 30].forEach((v) => r.createPriceLine({ price: v, color: "#94a3b8", lineStyle: LineStyle.Dashed, lineWidth: 1, axisLabelVisible: true }));
      pane += 1;
    }
    if (show.macd) {
      const m = macd(closes);
      add(HistogramSeries, {}, pane).setData(
        bars.map((b, i) => ({ time: b.time, value: m.hist[i], color: m.hist[i] >= 0 ? "rgba(22,163,74,.5)" : "rgba(225,29,72,.5)" })).filter((p) => p.value != null),
      );
      add(LineSeries, { color: "#2563eb", lineWidth: 2 }, pane).setData(toLine(bars, m.line));
      add(LineSeries, { color: "#f59e0b", lineWidth: 2 }, pane).setData(toLine(bars, m.signal));
    }
    chart.panes().forEach((p, i) => i > 0 && p.setHeight(110));

    levels.forEach((l) =>
      main.createPriceLine({
        price: l.price, color: l.color || "#0f172a", lineWidth: 2,
        lineStyle: l.dashed ? LineStyle.Dashed : LineStyle.Solid, axisLabelVisible: true, title: l.title || "",
      }),
    );
    trendlines.forEach((t) => {
      const pts = [t.a, t.b].sort((x, y) => (x.time < y.time ? -1 : 1));
      if (pts[0].time === pts[1].time) return;
      add(LineSeries, { color: t.color || "#0ea5e9", lineWidth: 2, crosshairMarkerVisible: false }).setData(
        pts.map((p) => ({ time: p.time, value: p.price })),
      );
    });
    if (markers.length) createSeriesMarkers(main, [...markers].sort((a, b) => (a.time < b.time ? -1 : 1)));

    const onMove = (p) => {
      if (!p.time) return setHover(null);
      const i = indexOf.get(p.time);
      return setHover(i == null ? null : bars[i]);
    };
    chart.subscribeCrosshairMove(onMove);

    return () => {
      // On unmount the chart may already be gone (removed by the first effect).
      if (chartRef.current !== chart) return;
      chart.unsubscribeCrosshairMove(onMove);
      added.forEach((s) => chart.removeSeries(s));
      mainRef.current = null;
    };
  }, [bars, closes, indexOf, type, show, levels, trendlines, markers]);

  useEffect(() => {
    chartRef.current?.applyOptions({ timeScale: { timeVisible: intraday, secondsVisible: false } });
  }, [intraday]);

  // Fit the whole series when asked (new timeframe, replay start, etc.).
  // `range` = [first, last] bar index to show; otherwise the whole series.
  // The chart sizes itself after mount (autoSize), so fit again whenever the
  // box gets its real width, or a phone shows only the last few months.
  const [r0, r1] = range || [];
  useEffect(() => {
    const fit = () => {
      const ts = chartRef.current?.timeScale();
      if (!ts) return;
      if (r0 != null && r1 != null) ts.setVisibleLogicalRange({ from: r0 - 0.5, to: r1 + 1.5 });
      else ts.fitContent();
    };
    fit();
    let lastW = 0;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w && w !== lastW) {
        lastW = w;
        requestAnimationFrame(fit);
      }
    });
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [fitKey, bars.length, r0, r1]);

  // Zoom buttons: the mouse wheel and vertical swipes stay with the page, so
  // these are how a desktop reader zooms (a phone can also pinch).
  const zoom = (factor) => {
    const ts = chartRef.current?.timeScale();
    const r = ts?.getVisibleLogicalRange();
    if (!r) return;
    const mid = (r.from + r.to) / 2;
    const half = Math.max(4, ((r.to - r.from) / 2) * factor);
    ts.setVisibleLogicalRange({ from: mid - half, to: mid + half });
  };
  const fitAll = () => chartRef.current?.timeScale().fitContent();

  const b = hover || bars[bars.length - 1];
  const prev = bars[Math.max(0, bars.indexOf(b) - 1)];
  const chg = b && prev ? b.close - prev.close : 0;
  return (
    <div className="lc" style={{ "--lc-h": `${height}px` }}>
      <div className="lc-legend">
        <span className="lc-sym">{symbol} · {timeframe}</span>
        {b && (
          longLegend ? (
          <span className={`lc-long ${chg >= 0 ? "lc-up" : "lc-down"}`}>
            <span>Open <b>₹{b.open.toFixed(1)}</b></span> <span>High <b>₹{b.high.toFixed(1)}</b></span>{" "}
            <span>Low <b>₹{b.low.toFixed(1)}</b></span> <span>Close <b>₹{b.close.toFixed(1)}</b></span>{" "}
            <span>Change <b>{chg >= 0 ? "+" : ""}{chg.toFixed(1)}</b></span> <span>Volume <b>{fmtVol(b.volume)}</b></span>
          </span>
          ) : (
          <span className={chg >= 0 ? "lc-up" : "lc-down"}>
            O <b>{b.open.toFixed(1)}</b> H <b>{b.high.toFixed(1)}</b> L <b>{b.low.toFixed(1)}</b> C <b>{b.close.toFixed(1)}</b>{" "}
            {chg >= 0 ? "+" : ""}{chg.toFixed(1)} · Vol <b>{fmtVol(b.volume)}</b>
          </span>
          )
        )}
      </div>
      <div className="lc-canvas" ref={box} />
      {interactive && (
        <div className="lc-zoom" role="group" aria-label="Zoom the chart">
          <button type="button" aria-label="Zoom in" onClick={() => zoom(0.6)}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => zoom(1.6)}>−</button>
          <button type="button" aria-label="Show the whole chart" className="lc-zoom-fit" onClick={fitAll}>All</button>
        </div>
      )}
      {callouts.map((c) => (
        <div key={c.at} className={`lc-callout lc-callout--${c.at}`}>
          <span className="lc-callout-text">{c.text}</span>
          <span className="lc-callout-arrow" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}
