// A plain bar chart for the admin pages: one bar per day (or group), the
// value on hover, a light top line for the biggest value, and a hidden
// table for screen readers. With `inner` each bar also shows a darker part
// (e.g. "finished" inside "started"); the inner value is never bigger.
import { useState } from "react";

export default function AdminBars({ rows, label, innerLabel, height = 140, every = 1, caption }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...rows.map((r) => r.value || 0));
  const hasInner = rows.some((r) => r.inner != null);
  const shown = hover != null ? rows[hover] : null;

  return (
    <figure className="adm-bars">
      {hasInner && (
        <div className="adm-bars-legend">
          <span><i className="adm-bars-key" /> {label}</span>
          <span><i className="adm-bars-key adm-bars-key--inner" /> {innerLabel}</span>
        </div>
      )}
      <div className="adm-bars-plot" style={{ height }} onMouseLeave={() => setHover(null)}>
        <span className="adm-bars-max">{max}</span>
        <div className="adm-bars-row">
          {rows.map((r, i) => (
            <div
              key={r.key}
              className={`adm-bars-col${hover === i ? " is-hover" : ""}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              tabIndex={0}
              aria-label={`${r.label}: ${r.value} ${label}${hasInner ? `, ${r.inner ?? 0} ${innerLabel}` : ""}`}
            >
              <div className="adm-bars-bar" style={{ height: `${((r.value || 0) / max) * 100}%` }}>
                {hasInner && (
                  <div
                    className="adm-bars-inner"
                    style={{ height: r.value ? `${(Math.min(r.inner || 0, r.value) / r.value) * 100}%` : 0 }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
        {shown && (
          <div
            className="adm-bars-tip"
            style={{ left: `${((hover + 0.5) / rows.length) * 100}%` }}
            role="status"
          >
            <b>{shown.label}</b>
            <span>{shown.value} {label}</span>
            {hasInner && <span>{shown.inner ?? 0} {innerLabel}</span>}
          </div>
        )}
      </div>
      <div className="adm-bars-axis" aria-hidden="true">
        {rows.map((r, i) => (
          <span key={r.key}>{i % every === 0 || i === rows.length - 1 ? r.short ?? r.label : ""}</span>
        ))}
      </div>
      {caption && <figcaption className="adm-note">{caption}</figcaption>}
      <table className="adm-sr-only">
        <thead>
          <tr><th>Day</th><th>{label}</th>{hasInner && <th>{innerLabel}</th>}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}><td>{r.label}</td><td>{r.value}</td>{hasInner && <td>{r.inner ?? 0}</td>}</tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
