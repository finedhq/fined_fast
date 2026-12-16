// WinterArc Day 17 v2 Chapter 1 — "The profit & loss" as a glass of chai,
// drawn and animated with motion.
//   1.1 a tall glass holds ₹40 crore of revenue; "Pour out the costs" drains
//       it in four springs while a drop flies to each new ledger line,
//       leaving ₹5 crore of operating profit;
//   1.2 zoomed in on the ₹5 crore: after the reader's guess, "Pay interest and
//       tax" drains two more lines down to ₹3 crore of net profit;
//   1.3 next year: "Add the sale" pours a striped gold one-off layer on top
//       (₹3 → ₹5 crore) and tags it "one time".
// Saved as state.pnl = {poured, paid, sale}. All numbers made up*.
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PiDropFill, PiReceiptFill, PiWarehouseFill } from "react-icons/pi";
import { Num } from "./waArt";
import { NONE, SOFT, SPRING, useTicker } from "./waMotion";
import { saver, stepAt } from "./waState";
import { pnlRun } from "./winterarcDays1630Math";

const GX = 34;
const GW = 92;
const GTOP = 22;
const GBOT = 196;
const GH = GBOT - GTOP;

function Glass({ level, max, extra = 0, zoom, runKey, drops }) {
  const reduce = useReducedMotion();
  const h = (v) => (Math.max(0, v) / max) * GH;
  const id = "wk17-clip";
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={`M${GX} ${GTOP} L${GX + GW} ${GTOP} L${GX + GW - 8} ${GBOT} L${GX + 8} ${GBOT} Z`} />
        </clipPath>
        <pattern id="wk17-stripe" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#ffd43b" />
          <rect width="4" height="8" fill="#fab005" />
        </pattern>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={GX} y={GTOP} width={GW} height={GH} className="wk17-glass-bg" />
        <motion.rect x={GX} width={GW} className="wk17-chai" initial={false} animate={{ height: h(level), y: GBOT - h(level) }} transition={reduce ? NONE : SOFT} />
        <motion.rect
          x={GX}
          width={GW}
          fill="url(#wk17-stripe)"
          initial={false}
          animate={{ height: h(extra), y: GBOT - h(level) - h(extra) }}
          transition={reduce ? NONE : { ...SPRING, delay: extra ? 0.2 : 0 }}
        />
        <motion.ellipse cx={GX + GW / 2} rx={GW / 2} ry="4" className="wk17-foam" initial={false} animate={{ cy: GBOT - h(level) - h(extra) }} transition={reduce ? NONE : SOFT} />
      </g>
      <path d={`M${GX} ${GTOP} L${GX + 8} ${GBOT} L${GX + GW - 8} ${GBOT} L${GX + GW} ${GTOP}`} className="wk17-glass" />
      {zoom && (
        <text x={GX + GW / 2} y={GTOP - 8} textAnchor="middle" className="wk17-zoom">zoomed in</text>
      )}
      {!reduce &&
        drops.map((d) => (
          <motion.g
            key={`${runKey}-${d.id}`}
            initial={{ x: GX + GW / 2, y: GBOT - h(d.from), opacity: 0 }}
            animate={{ x: [GX + GW / 2, GX + GW + 30, 176], y: [GBOT - h(d.from), GBOT - h(d.from) - 30, d.y], opacity: [0, 1, 0] }}
            transition={{ duration: 0.6, delay: d.delay, ease: "easeInOut" }}
          >
            <g transform="translate(-7 -7)" className="wk17-drop">
              <PiDropFill size={14} />
            </g>
          </motion.g>
        ))}
    </g>
  );
}

function Ledger({ rows, x = 158, y0 = 30, gap = 25 }) {
  const reduce = useReducedMotion();
  return (
    <g>
      {rows.map((r, i) => (
        <motion.g key={r.id} initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={reduce ? NONE : { ...SPRING, delay: r.delay ?? 0 }}>
          <rect x={x} y={y0 + i * gap - 15} width="176" height="21" rx="6" className={`wk17-row${r.kind ? ` is-${r.kind}` : ""}`} />
          <text x={x + 8} y={y0 + i * gap} className="wk17-row-l">{r.label}</text>
          <text x={x + 168} y={y0 + i * gap} textAnchor="end" className="wk17-row-v">{r.value}</text>
        </motion.g>
      ))}
    </g>
  );
}

export default function PnlPour({ step, steps, state = {}, onState, config: c }) {
  const at = stepAt(step, 2);
  const s = state.pnl || {};
  const save = saver(onState, "pnl");
  const reduce = useReducedMotion();
  const [pourKey, setPourKey] = useState(0);
  const [payKey, setPayKey] = useState(0);
  const poured = useTicker(c.costs.length, 650, pourKey, !!s.poured);
  const paid = useTicker(c.below.length, 650, payKey, !!s.paid);
  const run = pnlRun(c.revenue, c.costs);
  const operating = run.at(-1).left;
  const below = pnlRun(operating, c.below);
  const net = below.at(-1).left;

  if (at === 0) {
    const p = pourKey ? poured : s.poured ? c.costs.length : 0;
    const level = p ? run[p - 1].left : c.revenue;
    const rows = [{ id: "rev", label: "Revenue", value: `₹${c.revenue}`, kind: "top" }, ...run.slice(0, p).map((r) => ({ id: r.id, label: r.label, value: `−₹${r.amount}` }))];
    if (p === c.costs.length) rows.push({ id: "op", label: "Operating profit", value: `₹${operating}`, kind: "profit", delay: 0.3 });
    const drops = run.slice(0, p).map((r, i) => ({ id: r.id, from: i ? run[i - 1].left : c.revenue, y: 30 + (i + 1) * 25 - 4, delay: 0 }));
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[0]}</p>
        <div className="wk10v-stage wk17-stage">
          <svg viewBox="0 0 340 210" className="wk16-svg" role="img" aria-label={`Glass at ₹${level} crore`}>
            <Glass level={level} max={c.revenue} runKey={pourKey} drops={drops.slice(-1)} />
            <text x={GX + GW / 2} y={GBOT - (level / c.revenue) * GH + 20} textAnchor="middle" className="wk17-level">₹{level}</text>
            <Ledger rows={rows} />
          </svg>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={pourKey > 0 && poured < c.costs.length}
          onClick={() => {
            setPourKey((k) => k + 1);
            save({ poured: true });
          }}
        >
          <PiDropFill aria-hidden="true" /> {s.poured ? c.texts.again : c.texts.pour}
        </motion.button>
        {p === c.costs.length && <p className="wf-out" aria-live="polite">{c.texts.operating}</p>}
      </div>
    );
  }

  if (at === 1) {
    const guessed = state.guesses?.[steps?.[1]?.step_id] !== undefined;
    const p = payKey ? paid : s.paid ? c.below.length : 0;
    const level = p ? below[p - 1].left : operating;
    const rows = [
      { id: "op", label: "Operating profit", value: `₹${operating}`, kind: "top" },
      ...below.slice(0, p).map((r) => ({ id: r.id, label: r.label, value: `−₹${r.amount}` })),
    ];
    if (p === c.below.length) rows.push({ id: "net", label: "Net profit", value: `₹${net}`, kind: "profit", delay: 0.3 });
    const drops = below.slice(0, p).map((r, i) => ({ id: r.id, from: i ? below[i - 1].left : operating, y: 30 + (i + 1) * 25 - 4, delay: 0 }));
    return (
      <div className="wf-figure">
        <p className="wf-note">{c.notes[1]}</p>
        <div className="wk10v-stage wk17-stage">
          <svg viewBox="0 0 340 210" className="wk16-svg" role="img" aria-label={`Glass at ₹${level} crore`}>
            <Glass level={level} max={6} zoom runKey={payKey} drops={drops.slice(-1)} />
            <text x={GX + GW / 2} y={GBOT - (level / 6) * GH + 20} textAnchor="middle" className="wk17-level">₹{level}</text>
            <Ledger rows={rows} />
            {!guessed && (
              <motion.text x="246" y="150" textAnchor="middle" className="wk10v-q" animate={reduce ? {} : { scale: [1, 1.15, 1] }} transition={reduce ? NONE : { repeat: Infinity, duration: 1.6 }}>
                ?
              </motion.text>
            )}
          </svg>
        </div>
        <motion.button
          type="button"
          className="wf-act"
          whileTap={{ scale: 0.97 }}
          disabled={!guessed || (payKey > 0 && paid < c.below.length)}
          onClick={() => {
            setPayKey((k) => k + 1);
            save({ paid: true });
          }}
        >
          <PiReceiptFill aria-hidden="true" /> {c.texts.pay}
        </motion.button>
        <p className="wf-out" aria-live="polite">{!guessed ? c.texts.guess_first : p === c.below.length ? c.texts.net : c.texts.pay + "."}</p>
      </div>
    );
  }

  const extra = s.sale ? c.oneOff.amount : 0;
  const rows = [
    { id: "chai", label: "Net profit from chai", value: `₹${net}`, kind: "profit" },
    ...(s.sale ? [{ id: "one", label: c.oneOff.label, value: `+₹${c.oneOff.amount}`, kind: "oneoff" }] : []),
    { id: "total", label: "Net profit reported", value: `₹${net + extra}`, kind: "top" },
  ];
  return (
    <div className="wf-figure">
      <p className="wf-note">{c.notes[2]}</p>
      <div className="wk10v-stage wk17-stage">
        <svg viewBox="0 0 340 210" className="wk16-svg" role="img" aria-label={`Net profit ₹${net + extra} crore${s.sale ? ", ₹2 crore of it one time" : ""}`}>
          <Glass level={net} max={6} extra={extra} zoom runKey={0} drops={[]} />
          <AnimatePresence>
            {s.sale && (
              <motion.g key="tag" initial={reduce ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={reduce ? NONE : { ...SPRING, delay: 0.4 }} style={{ transformOrigin: "80px 40px" }}>
                <rect x="36" y="30" width="88" height="20" rx="10" className="wk17-onetag" />
                <text x="80" y="44" textAnchor="middle" className="wk17-onetag-t">ONE TIME</text>
              </motion.g>
            )}
          </AnimatePresence>
          <Ledger rows={rows} y0={60} gap={30} />
        </svg>
      </div>
      <div className="wk16-stats is-two" aria-live="polite">
        <div className="wk10v-stat">
          <small>Reported</small>
          <strong><Num value={net + extra} format={(v) => `₹${v.toFixed(1).replace(/\.0$/, "")} crore`} /></strong>
        </div>
        <div className="wk10v-stat is-profit">
          <small>From selling chai</small>
          <strong>₹{net} crore</strong>
        </div>
      </div>
      <motion.button type="button" className={`wf-act${s.sale ? " is-alt" : ""}`} whileTap={{ scale: 0.97 }} onClick={() => save({ sale: !s.sale })}>
        <PiWarehouseFill aria-hidden="true" /> {s.sale ? c.texts.remove : c.texts.add}
      </motion.button>
      <p className={`wf-out${s.sale ? " is-warn" : ""}`} aria-live="polite">{s.sale ? c.texts.with : c.texts.plain}</p>
    </div>
  );
}
